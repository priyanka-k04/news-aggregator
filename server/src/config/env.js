import "dotenv/config";

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/news_aggregator",
  providers: (process.env.NEWS_PROVIDERS || "gnews,newsapi").split(",").map((s) => s.trim()).filter(Boolean),
  gnewsKey: process.env.GNEWS_API_KEY || "",
  newsapiKey: process.env.NEWSAPI_KEY || "",
  cacheTtlMs: (Number(process.env.CACHE_TTL_SECONDS) || 600) * 1000,
};

export const CATEGORIES = ["tech", "finance", "global", "sports"];