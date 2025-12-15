/**
 * Upwork Scraper - Apify Actor
 * 
 * This actor scrapes Upwork job listings from search results pages.
 * It handles anti-bot protection, Cloudflare challenges, and extracts detailed job information.
 */

const Apify = require("apify");
const UpworkScraper = require("./scraper");

Apify.main(async () => {
  const input = await Apify.getInput();

  if (!input) {
    throw new Error("Input is required. Please provide a URL and other parameters.");
  }

  // Validate input
  const validationError = validateInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  // Extract parameters with defaults
  const {
    searchUrl,
    maxJobs = 50,
    proxyUrl = null,
    scrollDelay = [1000, 3000],
    navigationTimeout = 60000,
    waitUntilEvent = "domcontentloaded",
    enableScreenshots = false,
    retryAttempts = 2,
  } = input;

  Apify.utils.log.info("Upwork Scraper Actor started");
  Apify.utils.log.info(`Search URL: ${searchUrl}`);
  Apify.utils.log.info(`Max Jobs: ${maxJobs}`);

  const dataset = await Apify.openDataset();
  const keyValueStore = await Apify.openKeyValueStore();
  const scraper = new UpworkScraper({
    proxyUrl,
    scrollDelay,
    navigationTimeout,
    waitUntilEvent,
    enableScreenshots,
  });

  let jobs = [];
  let success = false;

  for (let attempt = 1; attempt <= retryAttempts; attempt++) {
    try {
      Apify.utils.log.info(`Attempt ${attempt}/${retryAttempts}`);

      // Initialize browser
      await scraper.init();
      Apify.utils.log.info("Browser initialized successfully");

      // Navigate to the URL
      await scraper.navigate(searchUrl);
      Apify.utils.log.info("Navigation completed successfully");

      // Scrape jobs
      jobs = await scraper.scrapeJobs(maxJobs);
      Apify.utils.log.info(`Successfully scraped ${jobs.length} jobs`);

      success = true;
      break;
    } catch (error) {
      Apify.utils.log.error(`Attempt ${attempt} failed: ${error.message}`);

      if (enableScreenshots) {
        try {
          const screenshot = await scraper.takeScreenshot();
          await keyValueStore.setValue(
            `screenshot_attempt_${attempt}_${Date.now()}`,
            screenshot,
            { contentType: "image/png" }
          );
          Apify.utils.log.info("Screenshot saved for debugging");
        } catch (screenshotError) {
          Apify.utils.log.warning(`Failed to save screenshot: ${screenshotError.message}`);
        }
      }

      // If this is the last attempt, close and rethrow
      if (attempt === retryAttempts) {
        await scraper.close();
        throw error;
      }

      // Wait before retry
      Apify.utils.log.info("Waiting before retry...");
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }

  // Save results to dataset
  if (jobs.length > 0) {
    await dataset.pushData(jobs);
    Apify.utils.log.info(`Saved ${jobs.length} jobs to dataset`);
  }

  // Save metadata
  const metadata = {
    timestamp: new Date().toISOString(),
    successfulScrape: success,
    jobsScraped: jobs.length,
    searchUrl,
    version: require("./package.json").version,
  };

  await keyValueStore.setValue("metadata", metadata);
  Apify.utils.log.info("Scraping completed successfully");

  // Close browser
  await scraper.close();
});

/**
 * Validates the input parameters
 * @param {Object} input - Input parameters
 * @returns {string|null} Error message or null if valid
 */
function validateInput(input) {
  if (!input.searchUrl) {
    return "searchUrl is required";
  }

  if (typeof input.searchUrl !== "string") {
    return "searchUrl must be a string";
  }

  if (!input.searchUrl.includes("upwork.com")) {
    return "searchUrl must be a valid Upwork URL";
  }

  if (input.maxJobs && (typeof input.maxJobs !== "number" || input.maxJobs < 1)) {
    return "maxJobs must be a positive number";
  }

  if (input.proxyUrl && typeof input.proxyUrl !== "string") {
    return "proxyUrl must be a string";
  }

  if (input.navigationTimeout && typeof input.navigationTimeout !== "number") {
    return "navigationTimeout must be a number";
  }

  return null;
}
