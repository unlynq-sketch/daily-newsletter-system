# Daily Newsletter System

Automated 9AM newsletter pipeline tuned for Unlynq-style short-form ideas:

1. Scrapes trending topics from Reddit, YouTube, Google Trends, Hacker News, Product Hunt, and Google News.
2. Scores and deduplicates the strongest 5 trend candidates.
3. Turns the top 3 trend candidates into direct Hinglish short-form scripts using built-in templates.
4. Emails the scripts through Gmail SMTP.

The scoring is biased toward:

- Free or freemium AI tools
- Useful websites, directories, platforms, and marketplaces
- UGC campaign platforms and creator opportunity sites
- Website generators, app builders, coding helpers, and no-code tools
- Content creation and organic growth
- Useful creator/business workflows
- Business models, side hustles, SaaS, agency, and finance angles
- Practical growth and mindset ideas

## Setup

Install dependencies:

```bash
npm install
```

Add your real values to `.env`:

```bash
GMAIL_USER=your@gmail.com
GMAIL_APP_PASSWORD=your_gmail_app_password
YOUTUBE_API_KEY=your_youtube_data_api_key
RECIPIENT_EMAIL=your@email.com
```

For Gmail, use an app password rather than your normal Gmail password. A regular account password usually will not work with Gmail SMTP, and it should not be stored in `.env`.

YouTube is optional. Leave `YOUTUBE_API_KEY` empty to skip YouTube and use Reddit + Google Trends only.

Reddit and Google Trends do not need keys in this setup.

## Run

Start the daily 9AM scheduler:

```bash
npm start
```

Run the full pipeline immediately for testing:

```bash
npm run test:run
```

Check TypeScript:

```bash
npm run typecheck
```

## Run Automatically Without Keeping Your Laptop On

Use GitHub Actions. The workflow is already included at `.github/workflows/daily-newsletter.yml`.

It runs every day at 9:00 AM India time and can also be run manually from GitHub.

Add these repository secrets in GitHub:

```bash
GMAIL_USER=unlynq@gmail.com
GMAIL_APP_PASSWORD=your_gmail_app_password
RECIPIENT_EMAIL=unlynq@gmail.com
YOUTUBE_API_KEY=
```

Leave `YOUTUBE_API_KEY` empty if you want to keep skipping YouTube.

To add secrets:

1. Push this project to a GitHub repository.
2. Open the repository on GitHub.
3. Go to Settings -> Secrets and variables -> Actions.
4. Add each value under Repository secrets.
5. Open Actions -> Daily Newsletter -> Run workflow to test it once.

## Files

- `src/index.ts` starts the cron job and supports the `--test` flag.
- `src/scraper.ts` pulls Reddit, YouTube, Google Trends, Hacker News, Product Hunt, and Google News data in parallel.
- `src/generator.ts` generates direct Hinglish Reel-style scripts locally from the selected trend topics.
- `src/mailer.ts` formats and sends the HTML email.
- `src/utils.ts` handles keyword matching, deduplication, and scoring.
