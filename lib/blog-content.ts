/**
 * Blog body helpers shared by the dashboard editor and the public
 * article page. New posts store Tiptap HTML in `BlogPost.content`;
 * legacy posts written before the rich-text editor hold plain text
 * (blank line = paragraph, a line starting with `## ` = sub-heading).
 * These pure helpers detect which kind a stored body is and convert
 * legacy plain text to equivalent HTML for the editor.
 */

const HTML_TAG_PATTERN = /<\s*\/?\s*[a-zA-Z][^>]*>/;

/** True when the stored content contains at least one HTML tag. */
export function hasHtmlTags(content: string): boolean {
  return HTML_TAG_PATTERN.test(content);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Convert a legacy plain-text body to HTML: blank-line blocks become
 * <p> (single newlines kept as <br>), `## ` blocks become <h2>.
 */
export function plainTextToHtml(content: string): string {
  return content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      if (block.startsWith("## ")) {
        return `<h2>${escapeHtml(block.slice(3).trim().replace(/\n+/g, " "))}</h2>`;
      }

      return `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`;
    })
    .join("");
}

/** Stored content as HTML for the editor: HTML passes through, legacy text converts. */
export function storedContentToHtml(content: string): string {
  if (content.trim() === "") return "";
  return hasHtmlTags(content) ? content : plainTextToHtml(content);
}

/** True for editor output with no visible text, e.g. Tiptap's empty "<p></p>". */
export function isEmptyHtml(html: string): boolean {
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .trim();

  return text === "";
}
