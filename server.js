// File: server.js (debug-enabled)

const express = require("express");
const UpworkScraper = require("./scraper");

const app = express();
app.use(express.json({ limit: "5mb" }));

const PORT = process.env.PORT || 3000;

// Health check
app.get("/", (req, res) => {
  res.status(200).json({ message: "Upwork Scraper API is running." });
});

app.post("/scrape", async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "Upwork search URL is required." });
  }

  console.log(`\n📥 Received scrape request for URL: ${url}`);

  const scraper = new UpworkScraper();

  try {
    const initSuccess = await scraper.init();
    if (!initSuccess) {
      throw new Error("Browser init failed");
    }

    // 🔍 DEBUG HOOKS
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

    console.log("🌐 Starting navigation...");
    const navSuccess = await scraper.navigate(url);

    if (!navSuccess) {
      throw new Error(`Failed to navigate to ${url}`);
    }

    console.log("📋 Starting scrape phase...");
    const jobs = await scraper.scrapeJobs(10);

    console.log(`🎉 Scraping successful. Found ${jobs.length} jobs.`);
    res.status(200).json(jobs);

  } catch (err) {
    console.error("❌ SCRAPING FAILED:", err.message);

    // 📸 Capture screenshot if possible
    try {
      if (scraper.page) {
        await scraper.page.screenshot({
          path: `debug_failure_${Date.now()}.png`,
          fullPage: true,
        });
        console.log("📸 Screenshot saved for debugging");
      }
    } catch (sErr) {
      console.log("⚠️ Screenshot failed:", sErr.message);
    }

    res.status(500).json({
      error: "Scraping failed",
      details: err.message,
    });
  } finally {
    await scraper.close();
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Upwork Scraper API listening on http://localhost:${PORT}`);
});
