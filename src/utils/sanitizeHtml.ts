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
  // Tables carry no script vector, and generate.php instructs the model to use
  // one for any comparison. Without them here a generated table is flattened
  // into a run-on paragraph of cell text.
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption',
]
const ALLOWED_ATTR = ['href', 'title', 'target', 'rel', 'colspan', 'rowspan', 'scope']

// Blog HTML may come from the Gemini generator (see blogGenerator.ts) and can
// legally contain target="_blank" links. Without a forced rel, a malicious
// href on such a link keeps window.opener access to this tab (reverse
// tabnabbing) — the destination page could then navigate the original tab to
// a phishing page. Force noopener/noreferrer on every target="_blank" anchor
// regardless of what rel the source HTML supplied.
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A' && node.getAttribute('target') === '_blank') {
    node.setAttribute('rel', 'noopener noreferrer')
  }
})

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
