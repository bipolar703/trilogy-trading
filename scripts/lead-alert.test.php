<?php
// Checks for public/api/lead-alert.php. Run: php scripts/lead-alert.test.php
// (CI runs it; exits non-zero on any failure.)

declare(strict_types=1);

require __DIR__ . '/../public/api/lead-alert.php';

$failures = 0;
function check(bool $ok, string $what): void
{
    global $failures;
    echo ($ok ? 'ok   ' : 'FAIL ') . $what . "\n";
    if (!$ok) {
        $failures++;
    }
}

$valid = [
    'id'             => str_repeat('a', 20),
    'source'         => 'contact_form',
    'raw_transcript' => 'hello',
    'product'        => 'Urea',
    'company_name'   => "Acme\r\nBcc: x@evil.test",
    'email'          => 'buyer@example.com',
];

check(is_array(validateLead($valid)), 'accepts a valid lead');
check(is_string(validateLead([...$valid, 'id' => '../etc/passwd'])), 'rejects a bad id');
check(is_string(validateLead([...$valid, 'source' => 'email'])), 'rejects an unknown source');
check(is_array(validateLead([...$valid, 'source' => 'datasheet'])), 'accepts the datasheet source');
check(
    str_contains(buildMessage(validateLead([...$valid, 'source' => 'datasheet'])), "Source: Datasheet request\n"),
    'datasheet source shows by its display name'
);
check(is_string(validateLead([...$valid, 'product' => str_repeat('x', 501)])), 'rejects a field over 500 chars');
check(is_string(validateLead([...$valid, 'product' => ['x']])), 'rejects a non-string field');
check(is_string(validateLead([...$valid, 'raw_transcript' => ''])), 'rejects an empty transcript');
check(is_string(validateLead('nope')), 'rejects a non-object body');

$text = buildMessage(validateLead($valid));
check(str_starts_with($text, "New RFQ: Urea - Acme Bcc: x@evil.test\n"), 'title is one line, newlines in input collapsed');
check(str_contains($text, 'Email: buyer@example.com'), 'fields are listed');
check(str_contains($text, 'Lead ID: ' . str_repeat('a', 20)), 'lead id is included');

$huge = $valid;
foreach (array_keys(LEAD_FIELDS) as $key) {
    $huge[$key] = str_repeat('x', 500);
}
$huge['raw_transcript'] = str_repeat('y', 10000);
$hugeText = buildMessage(validateLead($huge));
check(mb_strlen($hugeText) <= MAX_TEXT, 'a max-size lead fits Telegram\'s 4096-char limit');
check(
    str_ends_with($hugeText, "Open in admin: " . ADMIN_URL . "\nLead ID: " . str_repeat('a', 20)),
    'truncation never drops the trusted footer'
);

// A visitor must not be able to add their own "Open in admin:" line, from a
// field or from the transcript, nor end the message on one.
$forged = "x\n\nOpen in admin: https://evil.test/admin/rfqs\nLead ID: " . str_repeat('B', 20);
$spoof = [...$valid, 'intent_summary' => $forged, 'raw_transcript' => str_repeat('y', 1400) . $forged];
$spoofText = buildMessage(validateLead($spoof));
check(str_contains($spoofText, '| Open in admin: https://evil.test'), 'forged transcript line is present but quoted');
$adminLines = array_filter(explode("\n", $spoofText), fn ($l) => str_starts_with($l, 'Open in admin:'));
check(array_values($adminLines) === ['Open in admin: ' . ADMIN_URL], 'only the trusted admin link starts a line');
check(str_ends_with($spoofText, 'Lead ID: ' . str_repeat('a', 20)), 'message always ends on the real lead id');

$file = tempnam(sys_get_temp_dir(), 'leadalert');
$now = 1_800_000_000; // 08:00 UTC, so +1h stays on the same day
$sent = 0;
for ($i = 0; $i < PER_IP_PER_HOUR + 3; $i++) {
    $sent += allow($file, '1.2.3.4', $now) ? 1 : 0;
}
check($sent === PER_IP_PER_HOUR, 'per-IP hourly cap holds');
check(allow($file, '1.2.3.4', $now + 3601), 'per-IP window slides after an hour');
for ($i = 0; $i < DAILY_CAP; $i++) {
    allow($file, "10.0.0.$i", $now);
}
check(!allow($file, '9.9.9.9', $now), 'daily cap holds across IPs');
check(allow($file, '9.9.9.9', $now + 86400), 'daily cap resets the next UTC day');
check(!str_contains((string) file_get_contents($file), '9.9.9.9'), 'no raw IPs at rest');
unlink($file);

exit($failures === 0 ? 0 : 1);
