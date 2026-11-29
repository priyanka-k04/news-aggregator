import { env } from "../config/env.js";
import { buildArticle } from "../utils/normalize.js";

const CATEGORY_MAP = { tech: "technology", finance: "business", global: "general", sports: "sports" };

export const isConfigured = () => Boolean(env.newsapiKey);

export async function fetchCategory(category) {
  const url = `https://newsapi.org/v2/top-headlines?country=us&category=${CATEGORY_MAP[category]}&pageSize=20`;
  const res = await fetch(url, { headers: { "X-Api-Key": env.newsapiKey }, signal: AbortSignal.timeout(8000) });
  const data = await res.json();
  if (!res.ok || data.status !== "ok") throw new Error(`NewsAPI: ${data.message || res.status}`);
  return (data.articles || [])
    .map((a) => buildArticle({ ...a, image: a.urlToImage, source: a.source?.name }, category))
    .filter(Boolean);
}