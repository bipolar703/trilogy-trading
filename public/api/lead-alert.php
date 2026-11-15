<?php
/**
 * New-lead alert. The browser posts a lead here right after saving it to
 * Firestore (src/services/leadsService.ts); this sends it to the sales
 * Telegram chat. Before this existed, alerts went through EmailJS from the
 * browser, which was never configured in production, so none was ever sent.
 *
 * WHY TELEGRAM
 * An instant push on the owner's phone, no mailbox password, no SPF/spam
 * filtering. Lead details (name, phone, email) end up in that chat.
 *
 * WHY NO AUTH
 * Anyone who can submit the public RFQ form can trigger this, by design. The
 * chat is fixed and the two caps below bound the worst case to a few dozen
 * junk messages a day.
 * ponytail: no App Check check. Verify the X-Firebase-AppCheck JWT against
 * Google's JWKS if junk alerts ever show up.
 *
 * Server setup: TELEGRAM_BOT_TOKEN (from @BotFather) and TELEGRAM_CHAT_ID
 * are written into config.php by the deploy workflow from GitHub secrets.
 */

declare(strict_types=1);

const DAILY_CAP       = 50; // alerts per UTC day, all senders together
const PER_IP_PER_HOUR = 10;
const MAX_TEXT        = 4096; // Telegram's sendMessage limit
const ADMIN_URL       = 'https://www.trilogytradingllc.com/admin/rfqs';

// Mirrors the source enum in firestore.rules and LeadRecord.source in
// src/services/leadsService.ts — change all three together.
const SOURCES = [
    'chat'         => 'Chat',
    'voice'        => 'Voice call',
    'contact_form' => 'Contact form',
    'datasheet'    => 'Datasheet request',
];

// Same fields and limits as isValidLead() in firestore.rules.
const LEAD_FIELDS = [
    'full_name'         => 'Name',
    'company_name'      => 'Company',
    'country'           => 'Country',
    'phone_whatsapp'    => 'Phone / WhatsApp',
    'email'             => 'Email',
    'buy_or_sell'       => 'Buy or sell',
    'product'           => 'Product',
    'specs'             => 'Specs',
    'quantity'          => 'Quantity',
    'incoterms'         => 'Incoterms',
    'origin'            => 'Origin',
    'destination'       => 'Destination',
    'timeline'          => 'Timeline',
    'payment_notes'     => 'Payment',
    'meeting_requested' => 'Meeting',
    'intent_summary'    => 'Summary',
];

// Mirrors isValidLead() in firestore.rules — change both together.
/** @return array<string, ?string>|string normalised lead, or an error message */
function validateLead(mixed $in): array|string
{
    if (!is_array($in)) {
        return 'Request body must be a JSON object.';
    }
    if (!is_string($in['id'] ?? null) || !preg_match('/^[A-Za-z0-9]{20}$/', $in['id'])) {
        return 'Invalid lead id.';
    }
    if (!is_string($in['source'] ?? null) || !isset(SOURCES[$in['source']])) {
        return 'Invalid source.';
    }
    $transcript = $in['raw_transcript'] ?? null;
    if (!is_string($transcript) || $transcript === '' || mb_strlen($transcript) > 10000) {
        return 'Invalid raw_transcript.';
    }

    $lead = ['id' => $in['id'], 'source' => $in['source'], 'raw_transcript' => $transcript];
    foreach (array_keys(LEAD_FIELDS) as $key) {
        $value = $in[$key] ?? null;
        if ($value !== null && (!is_string($value) || mb_strlen($value) > 500)) {
            return "Invalid $key.";
        }
        $lead[$key] = $value;
    }
    return $lead;
}

/** Collapse control characters (newlines included) to keep a value on one line. */
function oneLine(string $s, int $max = 150): string
{
    return mb_substr(trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $s)), 0, $max);
}

/**
 * Plain text, no parse_mode: lead fields are visitor input, and Markdown/HTML
 * parsing would let them break or spoof the formatting. For the same reason
 * every field is forced onto one line, transcript lines are quoted with "| ",
 * and the trusted footer is appended after truncation, so no visitor text can
 * add an "Open in admin:" line or push the real one out of the message.
 */
function buildMessage(array $lead): string
{
    $who = $lead['company_name'] ?? $lead['full_name'] ?? 'unknown sender';
    $lines = [
        oneLine('New RFQ: ' . ($lead['product'] ?? 'no product given') . ' - ' . $who),
        'Source: ' . SOURCES[$lead['source']],
        '',
    ];
    foreach (LEAD_FIELDS as $key => $label) {
        if (($lead[$key] ?? '') !== '') {
            $lines[] = "$label: " . oneLine($lead[$key], 500);
        }
    }
    // Keep the transcript's own line breaks, drop every other control char.
    $transcript = (string) preg_replace('/[\x00-\x09\x0B-\x1F\x7F]+/u', ' ', mb_substr($lead['raw_transcript'], 0, 1500));
    array_push(
        $lines,
        '',
        'Transcript (first 1500 characters):',
        '| ' . str_replace("\n", "\n| ", $transcript),
    );
    $footer = "\n\nOpen in admin: " . ADMIN_URL . "\nLead ID: " . $lead['id'];
    return mb_substr(implode("\n", $lines), 0, MAX_TEXT - mb_strlen($footer)) . $footer;
}

/**
 * Per-IP and daily caps, persisted in one flock'ed JSON file. IPs are stored
 * as hash prefixes, never raw.
 */
function allow(string $file, string $clientIp, int $now): bool
{
    $fp = @fopen($file, 'c+');
    if ($fp === false) {
        error_log('lead-alert.php: cannot open ' . $file . ', sending without a cap');
        return true; // a real lead's alert matters more than the cap
    }
    flock($fp, LOCK_EX);
    $state = json_decode((string) stream_get_contents($fp), true);
    $today = gmdate('Y-m-d', $now);
    if (!is_array($state) || ($state['date'] ?? '') !== $today) {
        $state = ['date' => $today, 'total' => 0, 'ips' => []];
    }

    $key = substr(hash('sha256', $clientIp), 0, 16);
    $recent = array_values(array_filter($state['ips'][$key] ?? [], fn ($t) => $t > $now - 3600));
    $ok = $state['total'] < DAILY_CAP && count($recent) < PER_IP_PER_HOUR;
    if ($ok) {
        $state['total']++;
        $recent[] = $now;
    }
    $state['ips'][$key] = $recent;

    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, (string) json_encode($state));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return $ok;
}

// Behind Hostinger's CDN the TCP peer can be the edge rather than the
// visitor; the last X-Forwarded-For hop is the one the nearest proxy added.
function clientIp(): string
{
    $xff = (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');
    if ($xff !== '') {
        $hops = array_map('trim', explode(',', $xff));
        return (string) end($hops);
    }
    return (string) ($_SERVER['REMOTE_ADDR'] ?? '');
}

function sendTelegram(string $token, string $chatId, string $text): void
{
    $ch = curl_init("https://api.telegram.org/bot$token/sendMessage");
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 15,
        CURLOPT_POST           => true,
        CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS     => json_encode([
            'chat_id'                  => $chatId,
            'text'                     => $text,
            'disable_web_page_preview' => true,
        ]),
    ]);
    $raw = curl_exec($ch);
    $curlError = curl_error($ch);
    curl_close($ch);

    $reply = is_string($raw) ? json_decode($raw, true) : null;
    if (($reply['ok'] ?? false) !== true) {
        // Never log the URL: it contains the bot token.
        throw new RuntimeException('Telegram sendMessage failed: ' . ($reply['description'] ?? $curlError ?: 'no response'));
    }
}

function respond(int $status, array $body): void // always exits
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

function main(): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');

    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        respond(405, ['error' => 'Method not allowed. Use POST.']);
    }
    try {
        require __DIR__ . '/config.php';
    } catch (\Throwable $e) {
        error_log('lead-alert.php: config.php failed to load: ' . $e->getMessage());
    }
    if (!defined('TELEGRAM_BOT_TOKEN') || !defined('TELEGRAM_CHAT_ID') || TELEGRAM_BOT_TOKEN === '' || TELEGRAM_CHAT_ID === '') {
        error_log('lead-alert.php: TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID missing from config.php');
        respond(503, ['error' => 'Lead alerts are not configured.']);
    }

    $lead = validateLead(json_decode((string) file_get_contents('php://input'), true));
    if (is_string($lead)) {
        respond(400, ['error' => $lead]);
    }
    if (!allow(__DIR__ . '/lead-alert-usage.json', clientIp(), time())) {
        respond(429, ['error' => 'Too many alerts. Try again later.']);
    }

    try {
        sendTelegram(TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, buildMessage($lead));
    } catch (\Throwable $e) {
        error_log('lead-alert.php: ' . $e->getMessage());
        respond(502, ['error' => 'Could not send the alert.']);
    }
    respond(200, ['ok' => true]);
}

// Run only as the requested script, so the test can include the functions.
if (get_included_files()[0] === __FILE__) {
    main();
}
