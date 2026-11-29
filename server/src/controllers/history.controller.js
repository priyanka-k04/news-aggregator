import { asyncHandler } from "../utils/asyncHandler.js";
import { History } from "../models/History.js";
import { getArticleOr404 } from "../services/aggregator.service.js";

export const list = asyncHandler(async (req, res) => {
  const docs = await History.find({ userId: req.userId }).sort({ viewedAt: -1 }).limit(50).lean();
  res.json({ items: docs.map((d) => d.article) });
});

// Upsert: re-opening an article refreshes viewedAt instead of creating a duplicate.
export const add = asyncHandler(async (req, res) => {
  const article = await getArticleOr404(req.body?.articleId, req.userId);
  await History.updateOne(
    { userId: req.userId, articleId: article.id },
    { $set: { article, viewedAt: new Date() } },
    { upsert: true }
  );
  res.status(201).json({ recorded: true, articleId: article.id });
});