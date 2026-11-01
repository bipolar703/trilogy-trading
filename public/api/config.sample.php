<?php
/**
 * Copy this file to config.php (same folder, on the server only — config.php
 * is gitignored) and fill in the two free API keys:
 *
 *   Alpha Vantage: https://www.alphavantage.co/support/#api-key
 *   FRED:          https://fredaccount.stlouisfed.org/apikeys
 */

define('ALPHA_VANTAGE_KEY', 'YOUR_ALPHA_VANTAGE_KEY');
define('FRED_API_KEY', 'YOUR_FRED_API_KEY');
/**
 * AI content generation (generate.php).
 *
 * DeepSeek key:  https://platform.deepseek.com/api_keys
 *   Pay-as-you-go and cheap, but it IS real money — generate.php caps usage at
 *   DAILY_CALL_CAP calls per UTC day and refuses anyone without an admin claim.
 *
 * Firebase project id: the value of "default" in .firebaserc. Used to verify
 *   that an ID token was minted for THIS project before spending anything.
 */

define('DEEPSEEK_API_KEY', 'YOUR_DEEPSEEK_API_KEY');
define('FIREBASE_PROJECT_ID', 'onyx-park-464719-g2');

/**
 * New-lead email alerts (lead-alert.php): a Titan mailbox on the domain,
 * sent through smtp.titan.email:465. The deploy workflow fills these from
 * the SMTP_USER / SMTP_PASSWORD GitHub secrets.
 */

define('SMTP_USER', 'YOUR_MAILBOX@trilogytradingllc.com');
define('SMTP_PASSWORD', 'YOUR_MAILBOX_PASSWORD');
