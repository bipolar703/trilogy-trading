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
 * New-lead alerts (lead-alert.php) go to a Telegram chat.
 *
 * Bot token: @BotFather -> /newbot. Chat id: your numeric id from
 *   @userinfobot (press Start on the new bot first), or a group's id.
 * The deploy workflow fills these from the TELEGRAM_BOT_TOKEN /
 * TELEGRAM_CHAT_ID GitHub secrets.
 */

define('TELEGRAM_BOT_TOKEN', 'YOUR_BOT_TOKEN');
define('TELEGRAM_CHAT_ID', 'YOUR_CHAT_ID');
