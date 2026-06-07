import "dotenv/config";
import cron from "node-cron";
import { generateScripts } from "./generator";
import { sendEmail } from "./mailer";
import { scrapeTrending } from "./scraper";

const CRON_EXPRESSION = "0 9 * * *";

async function runPipeline(): Promise<void> {
  console.log("Scraping trending topics...");
  const topics = await scrapeTrending();

  console.log(`Found ${topics.length} top candidates.`);
  const scripts = await generateScripts(topics);

  console.log("Sending email...");
  await sendEmail(scripts);

  console.log("Daily scripts sent at 9AM");
}

function startScheduler(): void {
  cron.schedule(CRON_EXPRESSION, async () => {
    try {
      await runPipeline();
    } catch (error) {
      console.error("Daily newsletter pipeline failed:", error);
    }
  });

  console.log(`Daily newsletter scheduler started: ${CRON_EXPRESSION}`);
}

if (process.argv.includes("--test")) {
  runPipeline().catch((error) => {
    console.error("Test run failed:", error);
    process.exitCode = 1;
  });
} else {
  startScheduler();
}
