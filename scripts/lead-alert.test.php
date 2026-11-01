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
check(is_string(validateLead([...$valid, 'product' => str_repeat('x', 501)])), 'rejects a field over 500 chars');
check(is_string(validateLead([...$valid, 'product' => ['x']])), 'rejects a non-string field');
check(is_string(validateLead([...$valid, 'raw_transcript' => ''])), 'rejects an empty transcript');
check(is_string(validateLead('nope')), 'rejects a non-object body');

$msg = buildMessage(validateLead($valid));
check(!preg_match('/[\r\n]/', $msg['subject']), 'subject has no CR/LF (no header injection)');
check($msg['replyTo'] === 'buyer@example.com', 'a valid email becomes Reply-To');
check(
    buildMessage(validateLead([...$valid, 'email' => "a@b.co\r\nBcc: x@y.z"]))['replyTo'] === null,
    'an invalid email is never used as Reply-To',
);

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
