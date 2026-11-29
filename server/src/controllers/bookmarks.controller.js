
import { asyncHandler } from "../utils/asyncHandler.js";
import { Bookmark } from "../models/Bookmark.js";
import { getArticleOr404 } from "../services/aggregator.service.js";

export const list = asyncHandler(async (req, res) => {
  const docs = await Bookmark.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(100).lean();
  res.json({ items: docs.map((d) => d.article) });
});

// The client sends only an id; the server resolves the article itself.
export const add = asyncHandler(async (req, res) => {
  const article = await getArticleOr404(req.body?.articleId, req.userId);
  await Bookmark.updateOne({ userId: req.userId, articleId: article.id }, { $set: { article } }, { upsert: true });
  res.status(201).json({ bookmarked: true, articleId: article.id });
});

export const remove = asyncHandler(async (req, res) => {
  await Bookmark.deleteOne({ userId: req.userId, articleId: req.params.articleId });
  res.json({ bookmarked: false, articleId: req.params.articleId });
});