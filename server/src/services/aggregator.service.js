import { env } from "../config/env.js";
import * as gnews from "../providers/gnews.provider.js";
import * as newsapi from "../providers/newsapi.provider.js";
import * as mock from "../providers/mock.provider.js";
import { remember, registerArticles, getRegistered } from "./cache.service.js";
import { enrich } from "./insights.service.js";
import { Bookmark } from "../models/Bookmark.js";
import { History } from "../models/History.js";
import { HttpError } from "../middleware/errorHandler.js";

const PROVIDERS = { gnews, newsapi };

async function loadCategory(category) {
  const active = env.providers.map((n) => PROVIDERS[n]).filter((p) => p && p.isConfigured());
  const results = await Promise.allSettled(active.map((p) => p.fetchCategory(category)));
  results.filter((r) => r.status === "rejected").forEach((r) => console.warn("Provider failed:", r.reason.message));

  let articles = results.filter((r) => r.status === "fulfilled").flatMap((r) => r.value);
  const usedMock = articles.length === 0;
  if (usedMock) articles = await mock.fetchCategory(category);

  const seen = new Set();
  const unique = articles
    .filter((a) => !seen.has(a.title.toLowerCase()) && seen.add(a.title.toLowerCase()))
    .sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0))
    .map(enrich);

  registerArticles(unique);
  return { articles: unique, usedMock };
}

export async function getFeed({ category, page, limit }) {
  const { articles, usedMock } = await remember(`feed:${category}`, env.cacheTtlMs, () => loadCategory(category));
  const start = (page - 1) * limit;
  return {
    items: articles.slice(start, start + limit),
    page,
    limit,
    total: articles.length,
    hasMore: start + limit < articles.length,
    usedMock,
  };
}

// Cache first, then the user's saved snapshots (covers server restarts).
export async function getArticleOr404(id, userId) {
  if (typeof id !== "string" || !/^[a-f0-9]{16}$/.test(id)) throw new HttpError(400, "Invalid article id");
  const cached = getRegistered(id);
  if (cached) return cached;
  const saved =
    (await Bookmark.findOne({ userId, articleId: id }).lean()) ||
    (await History.findOne({ userId, articleId: id }).lean());
  if (!saved) throw new HttpError(404, "Article not found. Refresh the feed and try again.");
  return saved.article;
}