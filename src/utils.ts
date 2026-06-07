import { RawTopic } from "./types";

export const TREND_KEYWORDS = [
  "free",
  "freemium",
  "ai",
  "content",
  "creator",
  "organic",
  "prompt",
  "website",
  "site",
  "directory",
  "platform",
  "marketplace",
  "ugc",
  "campaign",
  "coding",
  "code",
  "developer",
  "website builder",
  "app builder",
  "automation",
  "agent",
  "video",
  "image",
  "editing",
  "growth",
  "mindset",
  "career",
  "business",
  "model",
  "side hustle",
  "finance",
  "jobs",
  "cash flow",
  "lead",
  "leads",
  "templates",
  "resources",
  "founder",
  "startup",
  "tool",
  "hack",
  "exposed",
  "broke",
  "viral",
  "saas",
  "money",
  "build"
];

const RELEVANCE_KEYWORDS = [
  ...TREND_KEYWORDS,
  "business",
  "entrepreneur",
  "creator",
  "shorts",
  "reels",
  "instagram",
  "youtube",
  "personal growth",
  "productivity",
  "workflow",
  "useful website",
  "free tools",
  "tool directory",
  "ugc platform",
  "website generator",
  "coding assistant",
  "no-code",
  "digital product",
  "free ai",
  "ai tools",
  "content creation",
  "creator economy",
  "side business",
  "income",
  "career growth",
  "automation",
  "software",
  "tech",
  "marketing",
  "sales",
  "agency",
  "funding",
  "revenue"
];

const SOURCE_WEIGHT: Record<RawTopic["source"], number> = {
  Reddit: 3,
  YouTube: 2,
  "Google Trends": 1,
  "Hacker News": 2,
  "Product Hunt": 5,
  "Google News": 3
};

export function keywordMatches(text: string, keywords = TREND_KEYWORDS): string[] {
  const normalized = text.toLowerCase();
  return keywords.filter((keyword) => normalized.includes(keyword.toLowerCase()));
}

export function isRelevant(text: string, keywords = TREND_KEYWORDS): boolean {
  return keywordMatches(text, keywords).length > 0;
}

export function dedupeTopics(topics: RawTopic[]): RawTopic[] {
  const seen = new Set<string>();

  return topics.filter((topic) => {
    const key = normalizeTitle(topic.title);
    if (!key || seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

export function pickTopCandidates(topics: RawTopic[], limit = 5): RawTopic[] {
  const sortedTopics = dedupeTopics(topics)
    .map((topic) => ({ ...topic, score: scoreTopic(topic) }))
    .filter((topic) => !isLowQualityRoundup(topic))
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

  const preferredPillars = ["AI tools", "Useful websites", "Coding tools", "Business model", "Content growth", "Growth mindset"];
  const selected: RawTopic[] = [];
  const usedKeys = new Set<string>();

  for (const pillar of preferredPillars) {
    const topic = sortedTopics.find((candidate) => {
      const candidatePillar = String(candidate.metadata?.pillar ?? inferPillar(candidate));
      return candidatePillar === pillar && !usedKeys.has(normalizeTitle(candidate.title));
    });

    if (topic) {
      selected.push(topic);
      usedKeys.add(normalizeTitle(topic.title));
    }

    if (selected.length >= limit) {
      return selected;
    }
  }

  for (const topic of sortedTopics) {
    const key = normalizeTitle(topic.title);
    if (!usedKeys.has(key)) {
      selected.push(topic);
      usedKeys.add(key);
    }

    if (selected.length >= limit) {
      break;
    }
  }

  return selected;
}

export function scoreTopic(topic: RawTopic): number {
  const searchableText = `${topic.title} ${topic.metadata?.description ?? ""} ${topic.metadata?.pillar ?? ""}`;
  const matches = keywordMatches(searchableText, RELEVANCE_KEYWORDS);
  const uniqueMatchScore = new Set(matches).size * 10;
  const sourceScore = SOURCE_WEIGHT[topic.source] ?? 0;
  const popularityScore = getPopularityScore(topic);
  const pillarScore = typeof topic.metadata?.pillar === "string" ? 15 : 0;
  const productLaunchScore = getProductLaunchScore(searchableText);
  const roundupPenalty = getRoundupPenalty(topic.title);

  return uniqueMatchScore + sourceScore + popularityScore + pillarScore + productLaunchScore - roundupPenalty;
}

function getPopularityScore(topic: RawTopic): number {
  if (typeof topic.upvotes === "number") {
    return Math.min(Math.floor(topic.upvotes / 1000), 10);
  }

  if (typeof topic.viewCount === "number") {
    return Math.min(Math.floor(topic.viewCount / 100000), 10);
  }

  return 0;
}

function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getProductLaunchScore(text: string): number {
  const lower = text.toLowerCase();
  const launchWords = [
    "launches",
    "launched",
    "introduces",
    "new pricing",
    "freemium access",
    "now you can",
    "product hunt",
    "platform",
    "marketplace",
    "website",
    "directory",
    "free access"
  ];

  return launchWords.some((word) => lower.includes(word)) ? 25 : 0;
}

function getRoundupPenalty(text: string): number {
  const lower = text.toLowerCase();
  const roundupWords = ["best ", "guide", "overview", "ranked", "reviewed", "to try in", "top 10", "10 best", "21 low-code", "app builders 2026"];

  return roundupWords.filter((word) => lower.includes(word)).length * 35;
}

function isLowQualityRoundup(topic: RawTopic): boolean {
  if (topic.source !== "Google News") {
    return false;
  }

  const lower = topic.title.toLowerCase();
  const roundupSignals = [
    "best ",
    "top ",
    "tools to",
    "builders to",
    "guide",
    "overview",
    "ranked",
    "reviewed",
    "how i ",
    "i avoided",
    "worth returning to",
    "my experience"
  ];

  return roundupSignals.some((signal) => lower.includes(signal));
}

function inferPillar(topic: RawTopic): string {
  const text = `${topic.title} ${topic.metadata?.description ?? ""}`.toLowerCase();

  if (text.includes("coding") || text.includes("developer") || text.includes("github") || text.includes("api")) {
    return "Coding tools";
  }

  if (text.includes("website") || text.includes("directory") || text.includes("platform") || text.includes("marketplace")) {
    return "Useful websites";
  }

  if (text.includes("business") || text.includes("finance") || text.includes("saas") || text.includes("agency")) {
    return "Business model";
  }

  if (text.includes("content") || text.includes("creator") || text.includes("reel") || text.includes("video")) {
    return "Content growth";
  }

  return "AI tools";
}
