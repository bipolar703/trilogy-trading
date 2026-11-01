<?php
/**
 * New-lead email alert. The browser posts a lead here right after saving it
 * to Firestore (src/services/leadsService.ts); this emails it to the sales
 * inbox. Before this existed, alerts went through EmailJS from the browser,
 * which was never configured in production, so no alert was ever sent.
 *
 * WHY SMTP AND NOT mail()
 * The domain's mail is on Titan and its SPF only authorises spf.titan.email.
 * mail() would leave from Hostinger's web servers and land in spam, if it
 * arrived at all.
 *
 * WHY NO AUTH
 * Anyone who can submit the public RFQ form can trigger this, by design. The
 * recipient is fixed and the two caps below bound the worst case to a few
 * dozen junk emails a day in our own inbox.
 * ponytail: no App Check check. Verify the X-Firebase-AppCheck JWT against
 * Google's JWKS if junk alerts ever show up.
 *
 * Server setup: SMTP_USER / SMTP_PASSWORD (a Titan mailbox on the domain) are
 * written into config.php by the deploy workflow from GitHub secrets.
 */

declare(strict_types=1);

const LEAD_ALERT_TO   = 'zhneikat@gmail.com'; // who receives new-lead alerts
const SMTP_HOST       = 'ssl://smtp.titan.email';
const SMTP_PORT       = 465;
const DAILY_CAP       = 50; // alerts per UTC day, all senders together
const PER_IP_PER_HOUR = 10;
const ADMIN_URL       = 'https://www.trilogytradingllc.com/admin/rfqs';

const SOURCES = ['chat' => 'Chat', 'voice' => 'Voice call', 'contact_form' => 'Contact form'];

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

/** Collapse control characters (CR/LF included) so text is safe in a header. */
function oneLine(string $s): string
{
    return mb_substr(trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $s)), 0, 150);
}

/** @return array{subject: string, body: string, replyTo: ?string} */
function buildMessage(array $lead): array
{
    $who = $lead['company_name'] ?? $lead['full_name'] ?? 'unknown sender';
    $lines = ['Source: ' . SOURCES[$lead['source']], ''];
    foreach (LEAD_FIELDS as $key => $label) {
        if (($lead[$key] ?? '') !== '') {
            $lines[] = "$label: {$lead[$key]}";
        }
    }
    array_push(
        $lines,
        '',
        'Transcript (first 1500 characters):',
        mb_substr($lead['raw_transcript'], 0, 1500),
        '',
        'Open in admin: ' . ADMIN_URL,
        'Lead ID: ' . $lead['id'],
    );

    $email = $lead['email'] ?? null;
    return [
        'subject' => oneLine('New RFQ: ' . ($lead['product'] ?? 'no product given') . ' - ' . $who),
        'body'    => implode("\r\n", $lines),
        'replyTo' => is_string($email) && filter_var($email, FILTER_VALIDATE_EMAIL) ? $email : null,
    ];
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

/** @param resource $fp */
function smtpExpect($fp, int $code): void
{
    $reply = '';
    while (($line = fgets($fp, 515)) !== false) {
        $reply .= $line;
        if (strlen($line) < 4 || $line[3] === ' ') {
            break; // last line of a (possibly multi-line) reply
        }
    }
    if ((int) substr($reply, 0, 3) !== $code) {
        throw new RuntimeException("SMTP expected $code, got: " . trim($reply));
    }
}

/** @param resource $fp */
function smtpCommand($fp, string $command, int $code): void
{
    fwrite($fp, $command . "\r\n");
    smtpExpect($fp, $code);
}

/** @param array{subject: string, body: string, replyTo: ?string} $msg */
function smtpSend(string $user, string $password, string $to, array $msg): void
{
    $fp = @fsockopen(SMTP_HOST, SMTP_PORT, $errno, $errstr, 15);
    if ($fp === false) {
        throw new RuntimeException("SMTP connect failed: $errstr ($errno)");
    }
    stream_set_timeout($fp, 15);
    try {
        smtpExpect($fp, 220);
        smtpCommand($fp, 'EHLO trilogytradingllc.com', 250);
        smtpCommand($fp, 'AUTH LOGIN', 334);
        smtpCommand($fp, base64_encode($user), 334);
        smtpCommand($fp, base64_encode($password), 235);
        smtpCommand($fp, "MAIL FROM:<$user>", 250);
        smtpCommand($fp, "RCPT TO:<$to>", 250);
        smtpCommand($fp, 'DATA', 354);

        $headers = [
            'From: "Trilogy Trading website" <' . $user . '>',
            'To: <' . $to . '>',
            'Subject: =?UTF-8?B?' . base64_encode($msg['subject']) . '?=',
            'Date: ' . date(DATE_RFC2822),
            'Message-ID: <' . bin2hex(random_bytes(12)) . '@trilogytradingllc.com>',
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: base64',
        ];
        if ($msg['replyTo'] !== null) {
            $headers[] = 'Reply-To: <' . $msg['replyTo'] . '>';
        }
        // Base64 lines never start with '.', so the body needs no dot-stuffing.
        $data = implode("\r\n", $headers) . "\r\n\r\n" . chunk_split(base64_encode($msg['body']), 76, "\r\n");
        fwrite($fp, $data);
        smtpCommand($fp, '.', 250);
        smtpCommand($fp, 'QUIT', 221);
    } finally {
        fclose($fp);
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
    if (!defined('SMTP_USER') || !defined('SMTP_PASSWORD') || SMTP_USER === '' || SMTP_PASSWORD === '') {
        error_log('lead-alert.php: SMTP_USER / SMTP_PASSWORD missing from config.php');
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
        smtpSend(SMTP_USER, SMTP_PASSWORD, LEAD_ALERT_TO, buildMessage($lead));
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
