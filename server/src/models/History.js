import mongoose from "mongoose";
import { articleSnapshot } from "./ArticleSnapshot.js";

const schema = new mongoose.Schema({
  userId: { type: String, required: true },
  articleId: { type: String, required: true },
  article: { type: articleSnapshot, required: true },
  viewedAt: { type: Date, default: Date.now },
});
schema.index({ userId: 1, articleId: 1 }, { unique: true });
schema.index({ userId: 1, viewedAt: -1 });

export const History = mongoose.model("History", schema);