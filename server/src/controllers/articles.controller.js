import { CATEGORIES } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../middleware/errorHandler.js";
import { getFeed, getArticleOr404 } from "../services/aggregator.service.js";
import { summarizeArticle } from "../services/summarizer.service.js";
import { answerQuestion } from "../services/qa.service.js";

export const list = asyncHandler(async (req, res) => {
  const category = String(req.query.category || "tech").toLowerCase();
  if (!CATEGORIES.includes(category)) throw new HttpError(400, `category must be one of: ${CATEGORIES.join(", ")}`);
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 10));
  res.json(await getFeed({ category, page, limit }));
});

export const summarize = asyncHandler(async (req, res) => {
  const article = await getArticleOr404(req.params.id, req.userId);
  res.json(await summarizeArticle(article));
});

export const ask = asyncHandler(async (req, res) => {
  const question = String(req.body?.question || "").trim();
  if (!question) throw new HttpError(400, "question is required");
  if (question.length > 300) throw new HttpError(400, "question must be at most 300 characters");
  const article = await getArticleOr404(req.params.id, req.userId);
  res.json(await answerQuestion(article, question));
});