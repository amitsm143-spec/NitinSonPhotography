import sanitizeHtmlLib from "sanitize-html";

const OPTIONS: sanitizeHtmlLib.IOptions = {
  allowedTags: [
    "p", "br", "hr", "h2", "h3", "h4", "blockquote", "em", "strong", "i", "b",
    "u", "s", "ul", "ol", "li", "a", "figure", "figcaption", "img", "span",
    "div", "table", "thead", "tbody", "tr", "th", "td",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel", "title"],
    img: ["src", "alt", "title", "width", "height", "loading"],
    "*": ["class"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: { img: ["http", "https"] },
  transformTags: {
    a: sanitizeHtmlLib.simpleTransform("a", { rel: "noopener noreferrer" }),
  },
};

export function sanitizeRichText(html: string | undefined | null): string {
  if (!html) return "";
  return sanitizeHtmlLib(html, OPTIONS);
}

export function stripHtml(html: string | undefined | null): string {
  if (!html) return "";
  return sanitizeHtmlLib(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim();
}
