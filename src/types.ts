export type TopicSource = "Reddit" | "YouTube" | "Google Trends" | "Hacker News" | "Product Hunt" | "Google News";

export interface RawTopic {
  title: string;
  source: TopicSource;
  url?: string;
  score?: number;
  upvotes?: number;
  viewCount?: number;
  metadata?: Record<string, string | number | boolean | undefined>;
}

export interface GeneratedScript {
  topic: string;
  source: TopicSource;
  why_trending: string;
  script: string;
}
