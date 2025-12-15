/**
 * Upwork Scraper - Core scraping logic
 * Handles Cloudflare, anti-bot protection, and job data extraction
 */

const puppeteerExtra = require("puppeteer-extra");
const StealthPlugin = require("puppeteer-extra-plugin-stealth");

// Use stealth mode to avoid detection
const puppeteer = puppeteerExtra.use(StealthPlugin());

class UpworkScraper {
  constructor(options = {}) {
    this.browser = null;
    this.page = null;
    this.proxyUrl = options.proxyUrl || null;
    this.scrollDelay = options.scrollDelay || [1000, 3000];
    this.navigationTimeout = options.navigationTimeout || 60000;
    this.waitUntilEvent = options.waitUntilEvent || "domcontentloaded";
    this.enableScreenshots = options.enableScreenshots || false;
    this.screenshotDir = options.screenshotDir || "./screenshots";
  }

  async init() {
    console.log("🚀 Initializing browser...");
    try {
      const launchOptions = {
        headless: "new",
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-gpu",
          "--disable-blink-features=AutomationControlled",
          "--window-size=1920,1080",
          "--start-maximized",
          "--disable-background-timer-throttling",
          "--disable-breakpad",
          "--disable-client-side-phishing-detection",
          "--disable-default-apps",
          "--disable-hang-monitor",
          "--disable-popup-blocking",
          "--disable-prompt-on-repost",
          "--disable-sync",
          "--enable-automation=false",
        ],
      };

      // Add proxy if provided
      if (this.proxyUrl) {
        launchOptions.args.push(`--proxy-server=${this.proxyUrl}`);
      }

      this.browser = await puppeteer.launch(launchOptions);
      this.page = await this.browser.newPage();

      // Set viewport
      await this.page.setViewport({ width: 1920, height: 1080 });

      // Set realistic user agent
      await this.page.setUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      );

      // Set extra headers
      await this.page.setExtraHTTPHeaders({
        "Accept-Language": "en-US,en;q=0.9",
      });

      console.log("✅ Browser initialized successfully");
      return true;
    } catch (err) {
      console.error("❌ Browser initialization failed:", err.message);
      throw err;
    }
  }

  async navigate(url) {
    console.log(`🌐 Navigating to ${url}`);

    try {
      // Navigate with custom timeout
      await this.page.goto(url, {
        waitUntil: this.waitUntilEvent,
        timeout: this.navigationTimeout,
      });

      console.log("✅ Page loaded");

      // Handle anti-bot protection
      await this.handleAntiBot();

      // Wait for jobs container to render
      await this.waitForJobsToRender();

      // Trigger React rendering via scroll
      await this.triggerScroll();

      // Count rendered jobs
      const count = await this.page.evaluate(
        () => document.querySelectorAll('a[href*="/jobs/"]').length
      );
      console.log(`🔎 Found ${count} job links after rendering`);

      return true;
    } catch (err) {
      console.error("❌ Navigation failed:", err.message);
      throw err;
    }
  }

  async handleAntiBot() {
    console.log("🛡️ Handling anti-bot protection...");

    try {
      // Simulate human mouse movement
      await this.page.mouse.move(100, 100);
      await this.delay(300, 800);
      await this.page.mouse.move(500, 500);
      await this.delay(200, 600);

      // Wait for the main navigation bar (indicates Cloudflare has passed)
      await this.page.waitForSelector("nav", {
        timeout: 45000,
        visible: false, // Don't wait for visibility
      });

      console.log("✅ Anti-bot protection bypassed");
    } catch (err) {
      // Take screenshot for debugging
      if (this.enableScreenshots) {
        await this.takeScreenshot("antibot_failed");
      }
      throw new Error(`Anti-bot bypass failed: ${err.message}`);
    }
  }

  async triggerScroll() {
    console.log("🧭 Triggering scroll to load jobs...");
    try {
      await this.page.evaluate(async () => {
        const scrollDelay = (min = 500, max = 1500) => {
          return new Promise((r) => setTimeout(r, Math.random() * (max - min) + min));
        };

        for (let i = 0; i < 8; i++) {
          window.scrollBy(0, window.innerHeight);
          await scrollDelay();
        }

        // Scroll back to top
        window.scrollTo(0, 0);
      });
    } catch (err) {
      console.log("⚠️ Scroll interrupted:", err.message);
    }
  }

  async waitForJobsToRender() {
    console.log("🔍 Waiting for job links to render...");
    try {
      await this.page.waitForFunction(
        () => {
          return document.querySelectorAll('a[href*="/jobs/"]').length > 0;
        },
        { timeout: 30000 }
      );
      console.log("✅ Job links detected");
    } catch (err) {
      throw new Error(`Failed to detect job links: ${err.message}`);
    }
  }

  async scrapeJobs(maxJobs = 20) {
    console.log(`📋 Scraping jobs (max: ${maxJobs})...`);
    const jobs = [];

    try {
      const jobLinks = await this.page.$$('a[href*="/jobs/"]');
      console.log(`✅ Found ${jobLinks.length} job links`);

      const limit = Math.min(jobLinks.length, maxJobs);

      for (let i = 0; i < limit; i++) {
        try {
          const job = await this.extractJobData(jobLinks[i]);
          jobs.push({
            index: jobs.length + 1,
            ...job,
            scrapedAt: new Date().toISOString(),
          });

          console.log(`✅ Job ${jobs.length}/${limit}: ${job.title.substring(0, 50)}...`);

          // Random delay to appear human-like
          await this.delay(...this.scrollDelay);
        } catch (err) {
          console.log(`⚠️ Job ${i + 1} extraction failed: ${err.message}`);
        }
      }

      console.log(`🎉 Successfully scraped ${jobs.length} jobs`);
      return jobs;
    } catch (err) {
      throw new Error(`Failed to scrape jobs: ${err.message}`);
    }
  }

  async extractJobData(linkElement) {
    return await linkElement.evaluate((link) => {
      // Find the closest card/article container
      const card = link.closest("article") || link.closest("[class*='card']") || link.closest("div");

      const getText = (sel) => {
        const el = card?.querySelector(sel);
        return el ? el.textContent.trim() : null;
      };

      const getMultiText = (sel) => {
        return Array.from(card?.querySelectorAll(sel) || [])
          .map((el) => el.textContent.trim())
          .filter((text) => text.length > 0);
      };

      // Extract job ID from URL
      const jobIdMatch = link.href.match(/\/jobs\/(\d+)/);
      const jobId = jobIdMatch ? jobIdMatch[1] : null;

      return {
        jobId,
        title: link.textContent.trim(),
        url: link.href,
        description: getText("p") || getText("[data-test*='Description']") || "Not available",
        budget: getText("li") || getText("[data-test*='budget']") || "Not specified",
        experienceLevel: getText("li:nth-child(2)") || getText("[data-test*='level']") || "Not specified",
        postedTime: getText("small") || getText("[data-test*='time']") || "Recently",
        skills: getMultiText("[data-test='token'] span, [data-test='skill']"),
        proposalCount: getText("[data-test*='proposals']") || null,
        rating: getText("[data-test*='rating']") || null,
        clientCountry: getText("[data-test*='country']") || null,
      };
    });
  }

  async takeScreenshot(name = "debug") {
    if (!this.browser) return null;

    try {
      const timestamp = Date.now();
      const filename = `${name}_${timestamp}.png`;
      await this.page.screenshot({ path: filename, fullPage: true });
      console.log(`📸 Screenshot saved: ${filename}`);
      return filename;
    } catch (err) {
      console.log(`⚠️ Failed to take screenshot: ${err.message}`);
      return null;
    }
  }

  async delay(min = 1000, max = 2000) {
    const duration = Math.random() * (max - min) + min;
    return new Promise((resolve) => setTimeout(resolve, duration));
  }

  async close() {
    if (this.browser) {
      try {
        await this.browser.close();
        console.log("🔒 Browser closed successfully");
      } catch (err) {
        console.log(`⚠️ Error closing browser: ${err.message}`);
      }
    }
  }
}

module.exports = UpworkScraper;
