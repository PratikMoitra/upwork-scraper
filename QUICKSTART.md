# Quick Start Guide

Get your Upwork scraper running in 5 minutes!

## For Apify Platform Users

### 1. Clone/Download This Repository

```bash
git clone <your-repo-url>
cd upwork-scraper
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Test Locally

```bash
npm run dev
```

Then in another terminal:
```bash
curl -X POST http://localhost:3000/scrape \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.upwork.com/nx/search/jobs/?q=node.js"}'
```

### 4. Deploy to Apify

```bash
npm install -g apify-cli
apify auth
apify push
```

### 5. Run on Apify

Go to https://apify.com/my-account/actors, find your actor, and create a task with:

```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=node.js",
  "maxJobs": 50
}
```

Click "Run" and wait for results!

---

## Common Use Cases

### Scrape React Jobs

```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=react",
  "maxJobs": 100
}
```

### Scrape with Budget Filter

```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=python&budget=1000-5000",
  "maxJobs": 50
}
```

### High-Volume Scraping with Proxy

```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=web+development",
  "maxJobs": 200,
  "proxyUrl": "http://proxy.example.com:8080",
  "navigationTimeout": 90000,
  "retryAttempts": 3
}
```

### Debug Mode

```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=node.js",
  "maxJobs": 10,
  "enableScreenshots": true
}
```

---

## Output

Your results will be saved to Apify Dataset with this structure:

```json
{
  "index": 1,
  "jobId": "1234567890",
  "title": "Build Node.js REST API",
  "url": "https://www.upwork.com/jobs/...",
  "description": "We need a Node.js expert to build...",
  "budget": "$2000 - $5000",
  "experienceLevel": "Intermediate",
  "postedTime": "2 hours ago",
  "skills": ["node.js", "rest-api", "javascript"],
  "scrapedAt": "2024-01-15T10:30:00Z"
}
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Navigation failed" | Increase `navigationTimeout` to 90000 |
| "No jobs found" | Verify URL works in browser, check query |
| "Anti-bot bypass failed" | Wait 5 minutes and retry, or use proxy |
| "Memory error" | Reduce `maxJobs` or increase memory |
| "Nothing happens" | Check logs in Apify console |

---

## Next Steps

- Read [README.md](./README.md) for full documentation
- Check [DEPLOYMENT.md](./DEPLOYMENT.md) for advanced setup
- See [input.example.json](./input.example.json) for all options

---

## Support

Need help? 
1. Check the README.md documentation
2. Review the logs in Apify console
3. Increase timeout values if scraping fails
4. Enable screenshots for debugging

Good luck! 🚀
