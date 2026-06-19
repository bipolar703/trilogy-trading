import DOMPurify from 'dompurify'

// Blog bodies are HTML authored in the admin tool and/or produced by the Gemini
// generator, then stored in Firestore and rendered to PUBLIC visitors via
// dangerouslySetInnerHTML. Without sanitization that is a stored-XSS vector
// (a crafted/prompt-injected <script>, <img onerror>, or javascript: URL would
// execute in every reader's browser). We allow only the formatting tags the
// blog prose styles target (see BlogPost.tsx) and strip everything else.
//
// DOMPurify auto-detects `window`, so this runs identically in the browser, the
// Playwright prerender (real Chromium), and jsdom tests.
const ALLOWED_TAGS = [
  'h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li',
  'strong', 'em', 'b', 'i', 'a', 'blockquote',
  'code', 'pre', 'br', 'hr', 'span',
]
const ALLOWED_ATTR = ['href', 'title', 'target', 'rel']

/** Sanitize untrusted blog HTML before injecting it via dangerouslySetInnerHTML. */
export function sanitizeBlogHtml(dirty: string | undefined | null): string {
  return DOMPurify.sanitize(dirty ?? '', {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    // Block javascript:/data: URLs in href; DOMPurify enforces a safe URI scheme
    // allowlist by default, this keeps it explicit.
    ALLOW_DATA_ATTR: false,
  })
}
