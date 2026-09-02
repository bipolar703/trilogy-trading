<?php
/**
 * AI content generation endpoint — DeepSeek proxy for the /blog/admin studio.
 *
 * WHY THIS IS SERVER-SIDE
 * The previous generator ran the model SDK in the browser, which put the API
 * key inside the public JS chunk where anyone could read it. See the note at
 * the top of src/lib/blogGenerator.ts. The key lives here, in config.php, and
 * never leaves the server.
 *
 * WHY THIS ONE NEEDS AUTH AND prices.php DOES NOT
 * prices.php serves cached public data. Every call to THIS endpoint spends
 * money on the DeepSeek account, so an open URL is an open wallet. Requests
 * must carry a Firebase ID token whose custom claims include admin:true — the
 * same claim that gates /admin/rfqs.
 *
 * One-time server setup: copy config.sample.php to config.php and fill in
 * DEEPSEEK_API_KEY and FIREBASE_PROJECT_ID.
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const DAILY_CALL_CAP  = 40;      // hard ceiling on spend per UTC day
const REQUEST_TIMEOUT = 180;     // long-form generation is slow
const MAX_TOPIC_LEN   = 300;
const DEEPSEEK_URL    = 'https://api.deepseek.com/chat/completions';
const DEEPSEEK_MODEL  = 'deepseek-chat';
const GOOGLE_CERTS_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

function fail(int $status, string $message, ?string $detail = null): void
{
    http_response_code($status);
    $body = ['error' => $message];
    if ($detail !== null) {
        $body['detail'] = $detail;
    }
    echo json_encode($body);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    fail(405, 'Method not allowed. Use POST.');
}

if (!is_file(__DIR__ . '/config.php')) {
    fail(500, 'Server is not configured.', 'Copy config.sample.php to config.php and fill in the keys.');
}
// A ParseError/Error in config.php is a Throwable, not an Exception — an
// uncaught one aborts the script before any fail() call runs, which is what
// once produced a blank body with no JSON at all. The exception detail goes
// to the server log only: an anonymous caller has no business learning why
// the server's own config file is broken.
try {
    require __DIR__ . '/config.php';
} catch (\Throwable $e) {
    error_log('generate.php: config.php failed to load — ' . get_class($e) . ': ' . $e->getMessage());
    fail(500, 'config.php failed to load.');
}

if (!defined('DEEPSEEK_API_KEY') || DEEPSEEK_API_KEY === '' || str_starts_with(DEEPSEEK_API_KEY, 'YOUR_')) {
    fail(500, 'DEEPSEEK_API_KEY is missing from config.php.');
}
if (!defined('FIREBASE_PROJECT_ID') || FIREBASE_PROJECT_ID === '' || str_starts_with(FIREBASE_PROJECT_ID, 'YOUR_')) {
    fail(500, 'FIREBASE_PROJECT_ID is missing from config.php.');
}

/* ─── 1. Verify the caller is an admin ──────────────────────────────────────
   Full RS256 verification against Google's rotating public certs. Anything
   less (decoding the payload without checking the signature) would let a
   forged token through, which is the same as no auth at all.
   ────────────────────────────────────────────────────────────────────────── */

function base64UrlDecode(string $input): string|false
{
    $remainder = strlen($input) % 4;
    if ($remainder !== 0) {
        $input .= str_repeat('=', 4 - $remainder);
    }
    return base64_decode(strtr($input, '-_', '+/'), true);
}

function googlePublicCerts(): array
{
    $cacheFile = __DIR__ . '/firebase-certs-cache.json';
    $cached = null;

    if (is_file($cacheFile)) {
        $decoded = json_decode((string) file_get_contents($cacheFile), true);
        if (is_array($decoded) && is_array($decoded['certs'] ?? null)) {
            $cached = $decoded;
            if (($decoded['expires'] ?? 0) > time()) {
                return $decoded['certs'];
            }
        }
    }

    $ch = curl_init(GOOGLE_CERTS_URL);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 15,
        CURLOPT_HEADER         => true,
    ]);
    $raw = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $headerSize = (int) curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    curl_close($ch);

    if ($raw === false || $status !== 200) {
        // Fall back to a stale cache rather than locking the studio out over a
        // transient Google blip.
        if ($cached !== null) {
            return $cached['certs'];
        }
        fail(503, 'Could not fetch Google signing certificates.');
    }

    $headers = substr((string) $raw, 0, $headerSize);
    $certs = json_decode(substr((string) $raw, $headerSize), true);
    if (!is_array($certs) || $certs === []) {
        fail(503, 'Google signing certificates were malformed.');
    }

    // Respect Google's own rotation window; default to one hour.
    $maxAge = 3600;
    if (preg_match('/max-age=(\d+)/i', $headers, $m) === 1) {
        $maxAge = max(300, (int) $m[1]);
    }

    @file_put_contents(
        $cacheFile,
        json_encode(['expires' => time() + $maxAge, 'certs' => $certs]),
        LOCK_EX
    );

    return $certs;
}

function verifyFirebaseIdToken(string $jwt, string $projectId): array
{
    $parts = explode('.', $jwt);
    if (count($parts) !== 3) {
        fail(401, 'Malformed authentication token.');
    }
    [$encodedHeader, $encodedPayload, $encodedSignature] = $parts;

    $header    = json_decode((string) base64UrlDecode($encodedHeader), true);
    $payload   = json_decode((string) base64UrlDecode($encodedPayload), true);
    $signature = base64UrlDecode($encodedSignature);

    if (!is_array($header) || !is_array($payload) || $signature === false) {
        fail(401, 'Malformed authentication token.');
    }
    if (($header['alg'] ?? '') !== 'RS256') {
        fail(401, 'Unexpected token algorithm.');
    }

    $kid = $header['kid'] ?? '';
    $certs = googlePublicCerts();
    if ($kid === '' || !isset($certs[$kid])) {
        fail(401, 'Token signing key is not recognised.');
    }

    $publicKey = openssl_pkey_get_public($certs[$kid]);
    if ($publicKey === false) {
        fail(500, 'Could not read Google signing certificate.');
    }

    $verified = openssl_verify(
        $encodedHeader . '.' . $encodedPayload,
        $signature,
        $publicKey,
        OPENSSL_ALGO_SHA256
    );
    if ($verified !== 1) {
        fail(401, 'Token signature is invalid.');
    }

    $now = time();
    $leeway = 60; // tolerate small clock drift between Hostinger and Google

    if (($payload['aud'] ?? '') !== $projectId) {
        fail(401, 'Token was issued for a different project.');
    }
    if (($payload['iss'] ?? '') !== 'https://securetoken.google.com/' . $projectId) {
        fail(401, 'Token issuer is not Firebase.');
    }
    if ((int) ($payload['exp'] ?? 0) < $now - $leeway) {
        fail(401, 'Token has expired. Sign out and back in.');
    }
    if ((int) ($payload['iat'] ?? 0) > $now + $leeway) {
        fail(401, 'Token was issued in the future.');
    }
    if (!is_string($payload['sub'] ?? null) || $payload['sub'] === '') {
        fail(401, 'Token has no subject.');
    }

    return $payload;
}

$authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
if (!preg_match('/^Bearer\s+(\S+)$/i', $authHeader, $m)) {
    fail(401, 'Missing Authorization header.');
}

$claims = verifyFirebaseIdToken($m[1], FIREBASE_PROJECT_ID);

if (($claims['admin'] ?? false) !== true) {
    fail(403, 'This account is not an administrator.');
}

/* ─── 2. Spend guard ────────────────────────────────────────────────────── */

$usageFile = __DIR__ . '/generate-usage.json';
$today = gmdate('Y-m-d');
$usage = ['date' => $today, 'calls' => 0];
if (is_file($usageFile)) {
    $decoded = json_decode((string) file_get_contents($usageFile), true);
    if (is_array($decoded) && ($decoded['date'] ?? '') === $today) {
        $usage = $decoded;
    }
}
if ((int) $usage['calls'] >= DAILY_CALL_CAP) {
    fail(429, 'Daily generation limit reached.', 'Cap is ' . DAILY_CALL_CAP . ' calls per day. It resets at 00:00 UTC.');
}
$usage['calls'] = (int) $usage['calls'] + 1;
@file_put_contents($usageFile, json_encode($usage), LOCK_EX);

/* ─── 3. Read the brief ─────────────────────────────────────────────────── */

$input = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($input)) {
    fail(400, 'Request body must be JSON.');
}

$topic = trim((string) ($input['topic'] ?? ''));
if ($topic === '') {
    fail(400, 'A topic is required.');
}
if (mb_strlen($topic) > MAX_TOPIC_LEN) {
    fail(400, 'Topic is too long.', 'Maximum ' . MAX_TOPIC_LEN . ' characters.');
}

$allowedCategories = ['market-insights', 'trade-finance', 'logistics', 'commodities', 'mena-markets'];
$category = (string) ($input['category'] ?? 'market-insights');
if (!in_array($category, $allowedCategories, true)) {
    fail(400, 'Unknown category.');
}

$audience = trim((string) ($input['audience'] ?? 'procurement managers and trade finance decision-makers in MENA'));
$withArabic = ($input['arabic'] ?? true) !== false;

/* ─── 4. Prompt ─────────────────────────────────────────────────────────────
   Written for answer-engine retrieval, not just keyword ranking. The rules
   below are what actually gets a page quoted by ChatGPT / Perplexity / AI
   Overviews: a self-contained direct answer near the top, question-shaped
   headings, one idea per paragraph, and concrete figures with their units.
   ────────────────────────────────────────────────────────────────────────── */

$systemPrompt = <<<PROMPT
You are the senior content strategist for Trilogy Supplies Commercial Agencies Trading LLC,
a B2B commodity trading company in Amman, Jordan serving MENA markets. The company trades
fertilizers, metals and steel, energy products, sulphur, silica sand, natural pozzolana,
solid recovered fuel, and rock phosphate.

Write for procurement managers, mill buyers, and trade finance officers. They are technical
readers. They do not want marketing language.

HARD RULES

1. Never invent a statistic, price, percentage, company name, or date. If a specific figure
   would strengthen a claim but you do not know it, write the claim qualitatively instead.
   A fabricated number in a trading publication is a commercial liability.
2. Never state or imply what Trilogy's prices, stock levels, or lead times are.
3. Use standard trade vocabulary exactly: Incoterms 2020 terms (FOB, CIF, CFR, DAP), MT for
   metric tonnes, and real standard names (EN 15359, ASTM C618, ISO 9001:2015).
4. British English spelling.
5. No hype adjectives: no "revolutionary", "game-changing", "cutting-edge", "unlock",
   "leverage" as a verb, "in today's fast-paced world", or "delve".

ANSWER ENGINE OPTIMISATION

Answer engines quote passages that stand alone. Therefore:

- The `answer` field must fully answer the title's implicit question in 40-60 words, with no
  pronoun that depends on earlier text, and no phrase like "as mentioned above".
- Every h2 in the body should read as a question a buyer would actually type, or as a concrete
  noun phrase. Never "Introduction", "Overview", or "Conclusion".
- Open each section with its conclusion, then support it. Do not build up to the point.
- One idea per paragraph, two to four sentences. Long paragraphs are not retrievable.
- Where a comparison exists, use a table. Tables get extracted intact.
- Name entities explicitly and repeatedly rather than using pronouns: write "rock phosphate",
  not "it".

BODY HTML

Return the body as clean semantic HTML using only these tags:
h2, h3, p, ul, ol, li, table, thead, tbody, tr, th, td, strong, em, blockquote.
No h1 (the page renders the title). No class, id, style, or script attributes. No markdown.
Aim for 900-1400 words.

OUTPUT

Return a single JSON object. No prose outside it, no code fences.
PROMPT;

$arabicInstruction = $withArabic
    ? 'Also provide Modern Standard Arabic for titleAr, excerptAr, answerAr, and bodyAr, and Arabic q/a pairs in faqAr. Translate meaning, not words. Keep standard names, grade codes, and Incoterms in Latin script (EN 15359, FOB, P2O5, MT). bodyAr uses the same HTML tag rules.'
    : 'Leave titleAr, excerptAr, answerAr and bodyAr as empty strings, and faqAr as an empty array.';

$schema = <<<SCHEMA
{
  "title":           "string, 50-65 characters, front-loaded with the main keyword, no company name",
  "metaDescription": "string, 140-155 characters, states the specific takeaway, not a teaser",
  "excerpt":         "string, 25-40 words, standalone summary for the blog index card",
  "answer":          "string, 40-60 words, the direct answer paragraph described above",
  "body":            "string, semantic HTML as described above",
  "faq":             "array of 4-6 objects, each {\\"q\\": string, \\"a\\": string}. q is a real buyer question, 8-15 words. a is 40-70 words, self-contained, answers without referring to the article",
  "tags":            "array of 4-6 lowercase strings, each 1-3 words",
  "readTime":        "integer, realistic minutes at 220 words per minute",
  "titleAr":         "string",
  "excerptAr":       "string",
  "answerAr":        "string",
  "bodyAr":          "string",
  "faqAr":           "array of objects with the same shape as faq"
}
SCHEMA;

$userPrompt = "Topic: {$topic}\n"
    . "Category: {$category}\n"
    . "Audience: {$audience}\n\n"
    . "{$arabicInstruction}\n\n"
    . "Return exactly this JSON shape:\n{$schema}";

/* ─── 5. Call DeepSeek ──────────────────────────────────────────────────── */

$requestBody = [
    'model' => DEEPSEEK_MODEL,
    'messages' => [
        ['role' => 'system', 'content' => $systemPrompt],
        ['role' => 'user',   'content' => $userPrompt],
    ],
    'response_format' => ['type' => 'json_object'],
    'temperature' => 0.6,
    'max_tokens' => 8000,
];

$ch = curl_init(DEEPSEEK_URL);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST           => true,
    CURLOPT_TIMEOUT        => REQUEST_TIMEOUT,
    CURLOPT_POSTFIELDS     => json_encode($requestBody, JSON_UNESCAPED_UNICODE),
    CURLOPT_HTTPHEADER     => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . DEEPSEEK_API_KEY,
    ],
]);
$response = curl_exec($ch);
$status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if ($response === false) {
    fail(502, 'Could not reach DeepSeek.', $curlError !== '' ? $curlError : null);
}
if ($status === 401) {
    fail(502, 'DeepSeek rejected the API key.', 'Check DEEPSEEK_API_KEY in config.php.');
}
if ($status === 402) {
    fail(502, 'The DeepSeek account has insufficient balance.');
}
if ($status === 429) {
    fail(503, 'DeepSeek is rate limiting. Try again shortly.');
}
if ($status !== 200) {
    fail(502, 'DeepSeek returned HTTP ' . $status . '.');
}

$decoded = json_decode((string) $response, true);
$content = $decoded['choices'][0]['message']['content'] ?? null;
if (!is_string($content) || $content === '') {
    fail(502, 'DeepSeek returned an empty completion.');
}

// json_object mode is reliable but not guaranteed; strip fences defensively.
$content = trim($content);
if (str_starts_with($content, '```')) {
    $content = (string) preg_replace('/^```[a-z]*\s*|\s*```$/i', '', $content);
}

$draft = json_decode($content, true);
if (!is_array($draft)) {
    fail(502, 'DeepSeek did not return valid JSON.');
}

/* ─── 6. Shape the reply ────────────────────────────────────────────────── */

function pairs(mixed $value): array
{
    if (!is_array($value)) {
        return [];
    }
    $out = [];
    foreach ($value as $item) {
        if (!is_array($item)) {
            continue;
        }
        $q = trim((string) ($item['q'] ?? ''));
        $a = trim((string) ($item['a'] ?? ''));
        if ($q !== '' && $a !== '') {
            $out[] = ['q' => $q, 'a' => $a];
        }
    }
    return array_slice($out, 0, 8);
}

$readTime = (int) ($draft['readTime'] ?? 0);
if ($readTime < 1 || $readTime > 120) {
    $words = str_word_count(strip_tags((string) ($draft['body'] ?? '')));
    $readTime = max(1, min(120, (int) ceil($words / 220)));
}

$tags = [];
if (is_array($draft['tags'] ?? null)) {
    foreach ($draft['tags'] as $tag) {
        $tag = trim((string) $tag);
        if ($tag !== '') {
            $tags[] = mb_strtolower($tag);
        }
    }
}

echo json_encode([
    'title'           => trim((string) ($draft['title'] ?? '')),
    'metaDescription' => mb_substr(trim((string) ($draft['metaDescription'] ?? '')), 0, 300),
    'excerpt'         => trim((string) ($draft['excerpt'] ?? '')),
    'answer'          => trim((string) ($draft['answer'] ?? '')),
    'body'            => trim((string) ($draft['body'] ?? '')),
    'faq'             => pairs($draft['faq'] ?? null),
    'tags'            => array_slice($tags, 0, 20),
    'readTime'        => $readTime,
    'titleAr'         => trim((string) ($draft['titleAr'] ?? '')),
    'excerptAr'       => trim((string) ($draft['excerptAr'] ?? '')),
    'answerAr'        => trim((string) ($draft['answerAr'] ?? '')),
    'bodyAr'          => trim((string) ($draft['bodyAr'] ?? '')),
    'faqAr'           => pairs($draft['faqAr'] ?? null),
    'usage'           => [
        'callsToday' => (int) $usage['calls'],
        'dailyCap'   => DAILY_CALL_CAP,
        'tokens'     => $decoded['usage']['total_tokens'] ?? null,
    ],
], JSON_UNESCAPED_UNICODE);
