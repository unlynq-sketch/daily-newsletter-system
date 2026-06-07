declare module "google-trends-api" {
  interface DailyTrendsOptions {
    geo?: string;
  }

  const googleTrends: {
    dailyTrends(options: DailyTrendsOptions): Promise<string>;
  };

  export default googleTrends;
}
