import crypto from "node:crypto";

const clean = (s) =>
  String(s ?? "")
    .replace(/\s*\[\+?\d+\s*chars\]\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

export const makeId = (url) => crypto.createHash("sha1").update(url).digest("hex").slice(0, 16);

// Every provider maps its schema to a raw shape; this builds the ONE unified model the frontend sees.
export function buildArticle(raw, category) {
  const title = clean(raw.title);
  const url = String(raw.url ?? "").trim();
  if (!title || !url || title === "[Removed]") return null;

  const description = clean(raw.description);
  const content = clean(raw.content);
  const date = new Date(raw.publishedAt);

  return {
    id: makeId(url),
    title,
    description,
    body: content.length > description.length ? content : description,
    url,
    image: /^https?:\/\//.test(raw.image || "") ? raw.image : null,
    source: clean(raw.source) || "Unknown",
    category,
    publishedAt: isNaN(date) ? null : date.toISOString(),
  };
}