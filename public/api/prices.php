<?php
/**
 * Live commodity prices endpoint — Hostinger (Apache/PHP) replacement for the
 * retired Firebase Cloud Function proxies (fredProxy / alphaVantageProxy),
 * which required paid billing to run.
 *
 * Fetches Alpha Vantage + FRED server-side (keys never reach the JS bundle)
 * and caches the combined payload to prices-cache.json for CACHE_TTL seconds,
 * so the free Alpha Vantage quota (25 requests/day) is never exhausted:
 * 5 commodities x 2 refreshes/day = 10 requests/day worst case.
 *
 * One-time server setup: copy config.sample.php to config.php (same folder)
 * and fill in the two free API keys.
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=3600');

const CACHE_TTL = 12 * 3600; // two refreshes per day

// Interval per Alpha Vantage series: oil/gas publish daily; the metals are
// monthly IMF indices (a daily interval does not exist for them).
const COMMODITIES = [
    'WTI'         => 'daily',
    'BRENT'       => 'daily',
    'NATURAL_GAS' => 'daily',
    'COPPER'      => 'monthly',
    'ALUMINUM'    => 'monthly',
];

const FRED_SERIES = [
    'WPU0651'         => 'Nitrogenous Fertilizer PPI',
    'PCU325311325311' => 'Fertilizer Manufacturing',
];

$cacheFile = __DIR__ . '/prices-cache.json';

$cache = null;
if (is_file($cacheFile)) {
    $decoded = json_decode((string) file_get_contents($cacheFile), true);
    if (is_array($decoded)) {
        $cache = $decoded;
    }
}

if ($cache !== null && time() - (int) ($cache['updated'] ?? 0) < CACHE_TTL) {
    echo json_encode($cache);
    exit;
}

// Cache missing or stale — refresh. Single-flight via lock file so concurrent
// visitors during a refresh don't each burn API quota; losers serve stale.
$lock = fopen($cacheFile . '.lock', 'c');
if ($lock === false || !flock($lock, LOCK_EX | LOCK_NB)) {
    serveStaleOrError($cache);
}

if (!is_file(__DIR__ . '/config.php')) {
    serveStaleOrError($cache);
}
require __DIR__ . '/config.php'; // defines ALPHA_VANTAGE_KEY and FRED_API_KEY

// Start from the old cache so a partial upstream failure keeps last-known
// values for the series that failed instead of dropping them.
$fresh = [
    'updated'     => time(),
    'commodities' => is_array($cache['commodities'] ?? null) ? $cache['commodities'] : [],
    'fred'        => is_array($cache['fred'] ?? null) ? $cache['fred'] : [],
];
$gotAnything = false;

foreach (COMMODITIES as $symbol => $interval) {
    $data = httpGetJson(
        'https://www.alphavantage.co/query?function=' . $symbol
        . '&interval=' . $interval . '&apikey=' . ALPHA_VANTAGE_KEY
    );
    // Rate-limit / error responses carry "Note"/"Information" instead of "data".
    $rows = $data['data'] ?? null;
    if (!is_array($rows)) {
        continue;
    }
    $rows = array_values(array_filter($rows, static fn ($r) => ($r['value'] ?? '.') !== '.'));
    if ($rows === []) {
        continue;
    }
    $latest = $rows[0];
    $change = 0.0;
    if (isset($rows[1]) && (float) $rows[1]['value'] !== 0.0) {
        $prev   = (float) $rows[1]['value'];
        $change = round(((float) $latest['value'] - $prev) / $prev * 100, 2);
    }
    $fresh['commodities'][$symbol] = [
        'value'  => (string) $latest['value'],
        'unit'   => (string) ($data['unit'] ?? 'USD'),
        'date'   => (string) $latest['date'],
        'change' => $change,
    ];
    $gotAnything = true;
}

foreach (FRED_SERIES as $seriesId => $title) {
    $data = httpGetJson(
        'https://api.stlouisfed.org/fred/series/observations?series_id=' . $seriesId
        . '&api_key=' . FRED_API_KEY . '&file_type=json&sort_order=desc&limit=2'
    );
    $obs = $data['observations'] ?? null;
    if (!is_array($obs) || count($obs) < 2) {
        continue;
    }
    $current = (float) $obs[0]['value'];
    $prev    = (float) $obs[1]['value'];
    $fresh['fred'][$seriesId] = [
        'id'          => $seriesId,
        'title'       => $title,
        'units'       => 'Index (Base 100)',
        'lastUpdated' => (string) $obs[0]['date'],
        'latestValue' => (string) $obs[0]['value'],
        'change'      => $prev !== 0.0 ? round(($current - $prev) / $prev * 100, 2) : 0.0,
    ];
    $gotAnything = true;
}

if (!$gotAnything) {
    serveStaleOrError($cache);
}

file_put_contents($cacheFile, json_encode($fresh), LOCK_EX);
echo json_encode($fresh);
exit;

// ── Helpers ──────────────────────────────────────────────────────────────────

function serveStaleOrError(?array $cache): void
{
    if ($cache !== null) {
        echo json_encode($cache); // stale beats nothing
    } else {
        http_response_code(503);
        echo json_encode(['error' => 'price data unavailable']);
    }
    exit;
}

function httpGetJson(string $url): ?array
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 8,
            CURLOPT_FOLLOWLOCATION => true,
        ]);
        $body = curl_exec($ch);
        curl_close($ch);
    } else {
        $body = @file_get_contents($url, false, stream_context_create(['http' => ['timeout' => 8]]));
    }
    if (!is_string($body)) {
        return null;
    }
    $json = json_decode($body, true);
    return is_array($json) ? $json : null;
}
