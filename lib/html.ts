/**
 * The HTML the basic editor produces, rebuilt from a short list of tags. Text is
 * escaped and every attribute is dropped, apart from links within this site.
 */
const ALLOWED = new Set([
  "p", "br", "strong", "em", "u", "h2", "h3", "h4", "ul", "ol", "li", "a", "blockquote",
]);
const RENAMED: Record<string, string> = { b: "strong", i: "em", div: "p", h1: "h2" };

const escapeText = (value: string) =>
  value
    .replace(/&(?!(?:[a-zA-Z]+|#\d+|#x[0-9a-fA-F]+);)/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/** A path or anchor on this site; anything else is not linked. */
function internalHref(attributes: string) {
  const match = attributes.match(/\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const href = (match?.[1] ?? match?.[2] ?? "").trim();
  return /^(\/(?!\/)|#)[^\s"<>\\]*$/.test(href) && !href.includes("&#")
    ? href
    : null;
}

export function sanitizeHtml(input: string): string {
  const source = input
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|iframe|object|template|noscript)\b[\s\S]*?<\/\1\s*>/gi, "");
  const open: string[] = [];
  let out = "";

  for (const part of source.split(/(<\/?[a-zA-Z][^<>]*>)/)) {
    const tag = part.match(/^<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^<>]*)>$/);
    if (!tag) {
      out += escapeText(part);
      continue;
    }
    const [, closing, rawName, attributes] = tag;
    const lower = rawName.toLowerCase();
    const name = RENAMED[lower] ?? lower;
    if (!ALLOWED.has(name)) continue;
    if (name === "br") {
      out += "<br>";
    } else if (closing) {
      const at = open.lastIndexOf(name);
      if (at === -1) continue;
      // Close anything left open inside it first.
      while (open.length > at) out += `</${open.pop()}>`;
    } else {
      const href = name === "a" ? internalHref(attributes) : null;
      out += href ? `<a href="${href}">` : `<${name}>`;
      open.push(name);
    }
  }
  while (open.length) out += `</${open.pop()}>`;
  return out.trim();
}

/** Accept editor HTML or the older plain text, and return safe HTML. */
export function toHtml(value: unknown): string {
  const text = typeof value === "string" ? value.trim() : "";
  const html = /<\/?(p|br|div|span|strong|em|b|i|u|h[1-4]|ul|ol|li|a|blockquote)\b[^<>]*>/i.test(text)
    ? sanitizeHtml(text)
    : text
        .split(/\n\s*\n/)
        .filter(Boolean)
        .map((p) => `<p>${escapeText(p.trim()).replace(/\n/g, "<br>")}</p>`)
        .join("");
  const visible = html.replace(/<[^>]*>|&nbsp;/g, "").trim();
  return visible ? html : "";
}
