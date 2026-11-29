import mongoose from "mongoose";

// We store a SNAPSHOT because news APIs can't re-fetch a story by id.
export const articleSnapshot = new mongoose.Schema(
  {
    id: String, title: String, description: String, body: String, url: String, image: String,
    source: String, category: String, publishedAt: String, sentiment: String, tags: [String],
  },
  { _id: false }
);