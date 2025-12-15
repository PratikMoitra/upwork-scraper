/**
 * Upwork Scraper - Express Development Server
 * 
 * Supports requests from:
 * - cURL
 * - Postman
 * - n8n (with full request options)
 * - Any HTTP client
 */

const express = require("express");
const UpworkScraper = require("./scraper");

const app = express();
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

const PORT = process.env.PORT || 3000;

// Health check
app.get("/", (req, res) => {
  res.status(200).json({ 
    message: "Upwork Scraper API is running.",
    version: "2.0.0",
    status: "✅ Ready"
  });
});

// Scraping endpoint - main handler
app.post("/scrape", async (req, res) => {
  // Extract URL from various request formats
  let url = req.body?.url || req.body?.body?.url;

  if (!url) {
    return res.status(400).json({ 
      error: "Upwork search URL is required.",
      example: { url: "https://www.upwork.com/nx/search/jobs/?q=node.js" }
    });
  }

  // Extract optional parameters with defaults
  const maxJobs = req.body?.maxJobs || req.body?.body?.maxJobs || 50;
  const navigationTimeout = req.body?.navigationTimeout || 60000;
  const scrollDelay = req.body?.scrollDelay || [1000, 3000];
  const enableScreenshots = req.body?.enableScreenshots || false;
  const retryAttempts = req.body?.retryAttempts || 2;

  console.log(`\n${'═'.repeat(80)}`);
  console.log(`📥 Received scrape request`);
  console.log(`   URL: ${url}`);
  console.log(`   Max Jobs: ${maxJobs}`);
  console.log(`   Timeout: ${navigationTimeout}ms`);
  console.log(`   Retries: ${retryAttempts}`);
  console.log(`${'═'.repeat(80)}`);

  const scraper = new UpworkScraper({
    navigationTimeout,
    scrollDelay,
    enableScreenshots
  });

  const startTime = Date.now();

  try {
    console.log("🚀 Phase 1: Browser initialization...");
    const initSuccess = await scraper.init();
    if (!initSuccess) {
      throw new Error("Browser initialization failed");
    }
    console.log("✅ Browser initialized successfully");

    // Attach debug hooks
    const page = scraper.page;

    page.on("console", (msg) => {
      console.log("🧠 PAGE LOG:", msg.text());
    });

    page.on("framenavigated", (frame) => {
      if (frame === page.mainFrame()) {
        console.log("🔁 Frame navigated to:", frame.url());
      }
    });

    page.on("pageerror", (err) => {
      console.log("💥 Page error:", err.message);
    });

    page.on("error", (err) => {
      console.log("💣 Browser error:", err.message);
    });

    console.log("🌐 Phase 2: Navigating to Upwork...");
    const navSuccess = await scraper.navigate(url);

    if (!navSuccess) {
      throw new Error(`Failed to navigate to ${url}`);
    }
    console.log("✅ Navigation completed successfully");

    console.log(`📋 Phase 3: Scraping jobs (max: ${maxJobs})...`);
    const jobs = await scraper.scrapeJobs(maxJobs);

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`\n${'═'.repeat(80)}`);
    console.log(`🎉 SCRAPING SUCCESSFUL`);
    console.log(`   Jobs scraped: ${jobs.length}`);
    console.log(`   Duration: ${duration}s`);
    console.log(`   Status: ✅ Complete`);
    console.log(`${'═'.repeat(80)}\n`);

    res.status(200).json({
      success: true,
      jobsCount: jobs.length,
      duration: `${duration}s`,
      timestamp: new Date().toISOString(),
      data: jobs
    });

  } catch (err) {
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.error(`\n${'═'.repeat(80)}`);
    console.error(`❌ SCRAPING FAILED`);
    console.error(`   Error: ${err.message}`);
    console.error(`   Duration: ${duration}s`);
    console.error(`${'═'.repeat(80)}\n`);

    // 📸 Capture screenshot if possible
    if (enableScreenshots) {
      try {
        if (scraper.page) {
          const screenshotPath = `debug_failure_${Date.now()}.png`;
          await scraper.page.screenshot({
            path: screenshotPath,
            fullPage: true,
          });
          console.log(`📸 Screenshot saved: ${screenshotPath}`);
        }
      } catch (sErr) {
        console.log(`⚠️ Screenshot failed: ${sErr.message}`);
      }
    }

    res.status(500).json({
      success: false,
      error: "Scraping failed",
      details: err.message,
      duration: `${duration}s`,
      timestamp: new Date().toISOString()
    });
  } finally {
    console.log("🔒 Closing browser...");
    await scraper.close();
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: "Endpoint not found",
    availableEndpoints: {
      GET: "/",
      POST: "/scrape"
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("💥 Server error:", err.message);
  res.status(500).json({
    error: "Internal server error",
    message: err.message
  });
});

app.listen(PORT, () => {
  console.log(`\n${'═'.repeat(80)}`);
  console.log(`🚀 Upwork Scraper API Server Started`);
  console.log(`   URL: http://localhost:${PORT}`);
  console.log(`   Version: 2.0.0`);
  console.log(`   Status: ✅ Ready`);
  console.log(`${'═'.repeat(80)}\n`);
});
