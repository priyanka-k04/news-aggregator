export const STOPWORDS = new Set(
  ("the a an and or but if of to in on for with at by from as is are was were be been it its this that these those " +
    "he she they we you i not no will would can could has have had do does did about after before over into than then " +
    "there their which who what when where how why more most said says also just").split(" ")
);

export const tokenize = (text = "") => text.toLowerCase().match(/[a-z][a-z'-]+/g) || [];

// Naive sentence splitter (breaks on abbreviations like "U.S."). Fine for an MVP; stated in the README.
export function splitSentences(text = "") {
  const seen = new Set();
  return (text.replace(/\s+/g, " ").match(/[^.!?]+(?:[.!?]+|$)/g) || [])
    .map((s) => s.trim())
    .filter((s) => s.length >= 25 && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase()));
}