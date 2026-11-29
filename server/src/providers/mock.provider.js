import { buildArticle } from "../utils/normalize.js";

const HEADLINES = {
  tech: ["Open-source model tops coding benchmark", "Chipmaker unveils low-power AI accelerator", "Startup launches privacy-first browser", "Cloud outage disrupts developers worldwide"],
  finance: ["Central bank holds interest rates steady", "Tech stocks rally on strong earnings", "Oil prices slide amid supply concerns", "Startup funding rebounds in latest quarter"],
  global: ["Leaders meet to discuss climate agreement", "Trade talks resume after months of delay", "Relief efforts expand after severe floods", "Election commission announces new schedule"],
  sports: ["Underdogs claim thrilling championship win", "Star striker signs record transfer deal", "Young sprinter breaks national record", "Coach praises defence after narrow victory"],
};

const SENTENCES = [
  "Analysts say the announcement could reshape the market over the next year.",
  "Officials confirmed the details at a press briefing on Monday morning.",
  "Several experts cautioned that the long-term impact remains uncertain.",
  "The company reported strong growth, while critics raised concerns about costs.",
  "Observers expect further updates in the coming weeks as the situation develops.",
  "Local reports describe a mixed reaction from customers and industry groups.",
];

export const isConfigured = () => true;

// Sample data so the app still demos when APIs are down or keys are missing.
export async function fetchCategory(category) {
  const heads = HEADLINES[category];
  return Array.from({ length: 40 }, (_, i) =>
    buildArticle(
      {
        title: `${heads[i % heads.length]} (${Math.floor(i / heads.length) + 1})`,
        description: SENTENCES[i % SENTENCES.length],
        content: [0, 1, 2, 3, 4].map((k) => SENTENCES[(i + k) % SENTENCES.length]).join(" "),
        url: `https://example.com/${category}/${i}`,
        image: `https://picsum.photos/seed/${category}${i}/480/270`,
        source: "Mock Wire",
        publishedAt: new Date(Date.now() - i * 37 * 60000).toISOString(),
      },
      category
    )
  );
}