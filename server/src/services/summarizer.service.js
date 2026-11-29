import { splitSentences, tokenize, STOPWORDS } from "../utils/text.js";
import { remember } from "./cache.service.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clip = (s, n = 220) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

// Extractive summarization: score sentences by word frequency, keep the top 3 in original order.
function pickBullets(article) {
  const sentences = splitSentences(`${article.description}. ${article.body}`);
  if (sentences.length === 0) return [clip(article.title)];

  const freq = {};
  for (const w of tokenize(`${article.title} ${sentences.join(" ")}`)) {
    if (!STOPWORDS.has(w)) freq[w] = (freq[w] || 0) + 1;
  }
  return sentences
    .map((text, index) => {
      const words = tokenize(text).filter((w) => !STOPWORDS.has(w));
      const score = words.reduce((sum, w) => sum + freq[w], 0) / Math.max(words.length, 1);
      return { text, index, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .sort((a, b) => a.index - b.index)
    .map((s) => clip(s.text));
}

export function summarizeArticle(article) {
  return remember(`summary:${article.id}`, 60 * 60 * 1000, async () => {
    await sleep(600 + Math.random() * 600); // simulate AI latency
    const bullets = pickBullets(article);
    return { articleId: article.id, bullets, partial: bullets.length < 3 };
  });
}