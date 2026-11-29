import mongoose from "mongoose";
import { articleSnapshot } from "./ArticleSnapshot.js";

const schema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    articleId: { type: String, required: true },
    article: { type: articleSnapshot, required: true },
  },
  { timestamps: true }
);
schema.index({ userId: 1, articleId: 1 }, { unique: true });

export const Bookmark = mongoose.model("Bookmark", schema);