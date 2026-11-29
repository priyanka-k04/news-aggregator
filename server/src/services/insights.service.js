import { tokenize, STOPWORDS } from "../utils/text.js";

const POSITIVE = new Set("growth gains surge record strong win wins won success boost breakthrough improved rises rally profit praised secure advance rebounds thrilling".split(" "));
const NEGATIVE = new Set("crisis crash falls fall loss losses decline drops layoffs outage attack war concerns concern risk risks fears warns warning fraud lawsuit injured delay slide".split(" "));

// Lexicon-based sentiment plus top keywords. Cheap and deterministic.
export function enrich(article) {
  const words = tokenize(`${article.title} ${article.body}`);
  let score = 0;
  const freq = {};
  for (const w of words) {
    if (POSITIVE.has(w)) score++;
    else if (NEGATIVE.has(w)) score--;
    if (!STOPWORDS.has(w) && w.length > 3) freq[w] = (freq[w] || 0) + 1;
  }
  const sentiment = score > 1 ? "positive" : score < -1 ? "negative" : "neutral";
  const tags = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([w]) => w);
  return { ...article, sentiment, tags };
}