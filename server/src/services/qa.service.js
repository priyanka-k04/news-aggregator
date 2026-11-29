import { splitSentences, tokenize, STOPWORDS } from "../utils/text.js";

// Mini retrieve-then-answer: rank the article's sentences by keyword overlap with the question.
export async function answerQuestion(article, question) {
  const wanted = new Set(tokenize(question).filter((w) => !STOPWORDS.has(w)));
  const ranked = splitSentences(`${article.description}. ${article.body}`)
    .map((text) => ({ text, hits: tokenize(text).filter((w) => wanted.has(w)).length }))
    .filter((s) => s.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 2);

  if (ranked.length === 0) {
    return { answer: "I couldn't find that in the available article text. Try the full article link.", grounded: false };
  }
  return { answer: ranked.map((s) => s.text).join(" "), grounded: true };
}