import axios from "axios";
import googleTrends from "google-trends-api";
import { RawTopic } from "./types";
import { isRelevant, pickTopCandidates } from "./utils";

interface RedditPost {
  data: {
    title: string;
    ups: number;
    permalink?: string;
  };
}

interface RedditResponse {
  data: {
    children: RedditPost[];
  };
}

interface YouTubeVideo {
  id: string;
  snippet?: {
    title?: string;
  };
  statistics?: {
    viewCount?: string;
  };
}

interface YouTubeResponse {
  items?: YouTubeVideo[];
}

interface GoogleTrendSearch {
  title?: {
    query?: string;
  };
}

interface GoogleTrendDay {
  trendingSearches?: GoogleTrendSearch[];
}

interface GoogleTrendResponse {
  default?: {
    trendingSearchesDays?: GoogleTrendDay[];
  };
}

interface HackerNewsHit {
  title?: string;
  url?: string;
  points?: number;
  objectID?: string;
}

interface HackerNewsResponse {
  hits?: HackerNewsHit[];
}

const REDDIT_URL =
  "https://www.reddit.com/r/entrepreneur+startups+technology+business+artificial+top.json?limit=10&t=day";

const YOUTUBE_CATEGORIES = ["28", "22"];
const HACKER_NEWS_QUERIES = [
  "Show HN AI tool",
  "free AI tool",
  "useful website",
  "website builder AI",
  "coding assistant",
  "AI workflow",
  "founder tool",
  "developer tool"
];
const PRODUCT_HUNT_FEED_URL = "https://www.producthunt.com/feed";
const GOOGLE_NEWS_QUERIES = [
  { query: "free AI tools useful website", pillar: "AI tools" },
  { query: "freemium AI video image generator tool", pillar: "AI tools" },
  { query: "AI website generator app builder no code", pillar: "Useful websites" },
  { query: "UGC creator marketplace campaign platform", pillar: "Useful websites" },
  { query: "free AI tools directory 400 tools", pillar: "Useful websites" },
  { query: "AI coding assistant developer tool launched", pillar: "Coding tools" },
  { query: "creator economy AI tools organic content", pillar: "Content growth" },
  { query: "new business model AI startup side hustle", pillar: "Business model" },
  { query: "SaaS agency finance AI automation business", pillar: "Business model" },
  { query: "career growth productivity mindset entrepreneurs", pillar: "Growth mindset" }
];

export async function scrapeTrending(): Promise<RawTopic[]> {
  const [redditTopics, youtubeTopics, googleTrendTopics, hackerNewsTopics, productHuntTopics, googleNewsTopics] = await Promise.all([
    fetchRedditTopics(),
    fetchYouTubeTrendingTopics(),
    fetchGoogleTrendsTopics(),
    fetchHackerNewsTopics(),
    fetchProductHuntTopics(),
    fetchGoogleNewsTopics()
  ]);

  return pickTopCandidates(
    [...redditTopics, ...youtubeTopics, ...googleTrendTopics, ...hackerNewsTopics, ...productHuntTopics, ...googleNewsTopics],
    5
  );
}

async function fetchRedditTopics(): Promise<RawTopic[]> {
  try {
    const response = await axios.get<RedditResponse>(REDDIT_URL, {
      headers: {
        "User-Agent": "daily-newsletter-system/1.0"
      }
    });

    return response.data.data.children
      .map((post) => post.data)
      .filter((post) => post.ups > 1000)
      .filter((post) => isRelevant(post.title))
      .map((post) => ({
        title: post.title,
        source: "Reddit" as const,
        url: post.permalink ? `https://reddit.com${post.permalink}` : undefined,
        upvotes: post.ups
      }));
  } catch (error) {
    console.error("Reddit scrape failed:", getErrorMessage(error));
    return [];
  }
}

async function fetchYouTubeTrendingTopics(): Promise<RawTopic[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    console.warn("Skipping YouTube: YOUTUBE_API_KEY is missing.");
    return [];
  }

  try {
    const categoryResults = await Promise.all(
      YOUTUBE_CATEGORIES.map((categoryId) => fetchYouTubeCategory(apiKey, categoryId))
    );

    return categoryResults.flat();
  } catch (error) {
    console.error("YouTube scrape failed:", getErrorMessage(error));
    return [];
  }
}

async function fetchYouTubeCategory(apiKey: string, categoryId: string): Promise<RawTopic[]> {
  const response = await axios.get<YouTubeResponse>("https://www.googleapis.com/youtube/v3/videos", {
    params: {
      part: "snippet,statistics",
      chart: "mostPopular",
      regionCode: "US",
      videoCategoryId: categoryId,
      maxResults: 5,
      key: apiKey
    }
  });

  return (response.data.items ?? [])
    .slice(0, 5)
    .map((video) => ({
      title: video.snippet?.title ?? "Untitled YouTube video",
      source: "YouTube" as const,
      url: `https://www.youtube.com/watch?v=${video.id}`,
      viewCount: Number(video.statistics?.viewCount ?? 0),
      metadata: {
        categoryId
      }
    }));
}

async function fetchGoogleTrendsTopics(): Promise<RawTopic[]> {
  try {
    const trendsJson = await googleTrends.dailyTrends({ geo: "US" });
    const parsed = JSON.parse(trendsJson) as GoogleTrendResponse;
    const trendDays = parsed.default?.trendingSearchesDays ?? [];

    return trendDays
      .flatMap((day) => day.trendingSearches ?? [])
      .map((trend) => trend.title?.query)
      .filter((query): query is string => Boolean(query))
      .filter((query) => isRelevant(query, ["business", "tech", "startup", "tool", "founder", "ai", "saas"]))
      .map((query) => ({
        title: query,
        source: "Google Trends" as const
      }));
  } catch (error) {
    console.error("Google Trends scrape failed:", getErrorMessage(error));
    return [];
  }
}

async function fetchHackerNewsTopics(): Promise<RawTopic[]> {
  try {
    const responses = await Promise.all(
      HACKER_NEWS_QUERIES.map((query) =>
        axios.get<HackerNewsResponse>("https://hn.algolia.com/api/v1/search_by_date", {
          params: {
            tags: "story",
            query,
            hitsPerPage: 5,
            numericFilters: "points>20"
          }
        })
      )
    );

    return responses
      .flatMap((response) => response.data.hits ?? [])
      .filter((hit) => Boolean(hit.title))
      .map((hit) => ({
        title: hit.title as string,
        source: "Hacker News" as const,
        url: hit.url ?? (hit.objectID ? `https://news.ycombinator.com/item?id=${hit.objectID}` : undefined),
        upvotes: hit.points ?? 0
      }));
  } catch (error) {
    console.error("Hacker News scrape failed:", getErrorMessage(error));
    return [];
  }
}

async function fetchProductHuntTopics(): Promise<RawTopic[]> {
  try {
    const response = await axios.get<string>(PRODUCT_HUNT_FEED_URL, {
      headers: {
        "User-Agent": "Mozilla/5.0 daily-newsletter-system/1.0",
        Accept: "application/atom+xml,text/xml"
      }
    });

    return parseProductHuntFeed(response.data)
      .filter((topic) => isRelevant(`${topic.title} ${topic.metadata?.description ?? ""}`, [
        "ai",
        "tool",
        "automation",
        "video",
        "image",
        "startup",
        "founder",
        "saas",
        "marketing",
        "content",
        "creator",
        "agent",
        "workflow",
        "website",
        "site",
        "platform",
        "marketplace",
        "directory",
        "coding",
        "developer",
        "no-code",
        "finance",
        "growth",
        "jobs",
        "ugc"
      ]))
      .slice(0, 10);
  } catch (error) {
    console.error("Product Hunt scrape failed:", getErrorMessage(error));
    return [];
  }
}

async function fetchGoogleNewsTopics(): Promise<RawTopic[]> {
  try {
    const responses = await Promise.all(
      GOOGLE_NEWS_QUERIES.map(async ({ query, pillar }) => {
        const response = await axios.get<string>("https://news.google.com/rss/search", {
          params: {
            q: query,
            hl: "en-US",
            gl: "US",
            ceid: "US:en"
          },
          headers: {
            "User-Agent": "Mozilla/5.0 daily-newsletter-system/1.0",
            Accept: "application/rss+xml,text/xml"
          }
        });

        return parseGoogleNewsFeed(response.data, pillar);
      })
    );

    return responses.flat().slice(0, 18);
  } catch (error) {
    console.error("Google News scrape failed:", getErrorMessage(error));
    return [];
  }
}

function parseProductHuntFeed(xml: string): RawTopic[] {
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];

  return entries.map((entry) => {
    const title = decodeXml(readTag(entry, "title") ?? "Untitled Product Hunt launch");
    const url = readLinkHref(entry);
    const description = decodeXml(stripHtml(readContentParagraph(entry)));

    return {
      title,
      source: "Product Hunt" as const,
      url,
      metadata: {
        description,
        pillar: inferPillarFromText(`${title} ${description}`)
      }
    };
  });
}

function parseGoogleNewsFeed(xml: string, pillar: string): RawTopic[] {
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];

  return items.slice(0, 5).map((item) => {
    const title = cleanNewsTitle(decodeXml(readTag(item, "title") ?? "Untitled trend"));
    const url = decodeXml(readTag(item, "link") ?? "");
    const description = cleanNewsDescription(decodeXml(stripHtml(readTag(item, "description") ?? "")), title);

    return {
      title,
      source: "Google News" as const,
      url,
      metadata: {
        description,
        pillar
      }
    };
  });
}

function readTag(value: string, tag: string): string | undefined {
  const match = value.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match?.[1]?.trim();
}

function readLinkHref(value: string): string | undefined {
  const match = value.match(/<link[^>]+rel="alternate"[^>]+href="([^"]+)"/i);
  return match?.[1];
}

function readContentParagraph(value: string): string {
  const content = readTag(value, "content") ?? "";
  const paragraph = content.match(/&lt;p&gt;\s*([\s\S]*?)\s*&lt;\/p&gt;/i);
  return paragraph?.[1]?.trim() ?? "";
}

function stripHtml(value: string): string {
  return value.replace(/&lt;[^&]*?&gt;/g, "").replace(/\s+/g, " ").trim();
}

function decodeXml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function cleanNewsTitle(title: string): string {
  return title.replace(/\s+-\s+[^-]+$/g, "").replace(/\s+/g, " ").trim();
}

function cleanNewsDescription(description: string, title: string): string {
  const withoutPublisher = description.replace(/\s{2,}.+$/g, "").replace(/\s+/g, " ").trim();

  if (withoutPublisher.toLowerCase() === title.toLowerCase()) {
    return "";
  }

  return withoutPublisher;
}

function inferPillarFromText(value: string): string {
  const lower = value.toLowerCase();

  if (
    lower.includes("ugc") ||
    lower.includes("campaign") ||
    lower.includes("marketplace") ||
    lower.includes("directory") ||
    lower.includes("website") ||
    lower.includes("no code") ||
    lower.includes("no-code")
  ) {
    return "Useful websites";
  }

  if (lower.includes("business") || lower.includes("finance") || lower.includes("cash flow") || lower.includes("saas") || lower.includes("agency")) {
    return "Business model";
  }

  if (lower.includes("job") || lower.includes("lead") || lower.includes("sales") || lower.includes("market data")) {
    return "Business model";
  }

  if (lower.includes("coding") || lower.includes("developer") || lower.includes("github") || lower.includes("api")) {
    return "Coding tools";
  }

  if (lower.includes("content") || lower.includes("creator") || lower.includes("video") || lower.includes("image")) {
    return "Content growth";
  }

  if (lower.includes("career") || lower.includes("mindset") || lower.includes("productivity")) {
    return "Growth mindset";
  }

  return "AI tools";
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
