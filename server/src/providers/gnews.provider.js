import { env } from "../config/env.js";
import { buildArticle } from "../utils/normalize.js";

const CATEGORY_MAP = { tech: "technology", finance: "business", global: "world", sports: "sports" };

export const isConfigured = () => Boolean(env.gnewsKey);

export async function fetchCategory(category) {
  const url = `https://gnews.io/api/v4/top-headlines?category=${CATEGORY_MAP[category]}&lang=en&max=10&apikey=${env.gnewsKey}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`GNews responded ${res.status}`);
  const data = await res.json();
  return (data.articles || [])
    .map((a) => buildArticle({ ...a, source: a.source?.name }, category))
    .filter(Boolean);
}
