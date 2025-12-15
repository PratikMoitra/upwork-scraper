# Getting Started - Upwork Jobs Scraper

Welcome! This guide will get you running in 5 minutes. Choose your path:

## 🚀 Path 1: Quick Local Test (5 min)

Perfect for: Trying it out locally

```bash
# Step 1: Install dependencies
npm install

# Step 2: Start development server
npm run dev

# Step 3: In a new terminal, make a request
curl -X POST http://localhost:3000/scrape \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.upwork.com/nx/search/jobs/?q=node.js"}'

# Watch the logs in the first terminal
# Results will appear as JSON response
```

**Expected Output:**
```json
[
  {
    "index": 1,
    "jobId": "123456",
    "title": "Node.js Developer Needed",
    "url": "https://www.upwork.com/jobs/...",
    "budget": "$2000 - $5000",
    ...
  }
]
```

✅ **Done!** You've successfully scraped Upwork jobs locally.

---

## 🌐 Path 2: Deploy to Apify (10 min)

Perfect for: Production use or scheduled scraping

### Prerequisites
- Apify account (free): https://apify.com
- Node.js 18+ installed

### Steps

**Step 1: Install Apify CLI**
```bash
npm install -g apify-cli
```

**Step 2: Authenticate**
```bash
apify auth
```
This will open your browser to generate an auth token.

**Step 3: Push to Apify**
```bash
apify push
```

You'll see:
```
Actor pushed to Apify.
Actor ID: YOUR_ACTOR_ID
URL: https://apify.com/yourprofile/upwork-jobs-scraper
```

**Step 4: Create a Task**
1. Go to: https://apify.com/my-account/actors
2. Find "upwork-jobs-scraper"
3. Click "Create task"
4. Add this input:
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=node.js",
  "maxJobs": 50
}
```
5. Click "Run"

**Step 5: Check Results**
- Watch the logs in real-time
- Results appear in "Dataset" tab
- Download as CSV or JSON

✅ **Done!** Your scraper is now live on Apify!

---

## 📚 Which Path Should I Choose?

### Choose Local (Path 1) if you:
- ✅ Want to test it works first
- ✅ Need to develop/modify the code
- ✅ Don't need scheduled scraping
- ✅ Want to integrate with local tools

### Choose Apify (Path 2) if you:
- ✅ Want a production-ready solution
- ✅ Need scheduled/recurring runs
- ✅ Want easy scaling
- ✅ Prefer cloud hosting
- ✅ Need API access to results

---

## 🔍 Next Steps

After getting started:

1. **Explore Features**
   - See [EXAMPLES.md](./EXAMPLES.md) for 10+ real-world examples
   - Try different search queries
   - Experiment with parameters

2. **Learn Configuration**
   - Check [input.example.json](./input.example.json)
   - Read about all input options in [README.md](./README.md#input-configuration)
   - Customize scrollDelay, timeout, etc.

3. **Advanced Usage**
   - Use proxies for large-scale scraping
   - Schedule recurring runs on Apify
   - Integrate results with your app
   - See [DEPLOYMENT.md](./DEPLOYMENT.md) for advanced setup

4. **Monitor & Maintain**
   - Check execution logs regularly
   - Watch for Upwork site changes
   - Update dependencies monthly
   - See [CHECKLIST.md](./CHECKLIST.md) for maintenance

---

## 🆘 Troubleshooting

### "npm: command not found"
→ Install Node.js from https://nodejs.org

### "Cannot find module 'apify'"
→ Run `npm install` first

### "Connection refused"
→ Make sure dev server is running (`npm run dev`)

### "No jobs found"
→ Verify the URL works in your browser

### "Cloudflare blocked me"
→ Increase `navigationTimeout`: `{"navigationTimeout": 90000}`

### More issues?
→ See [README.md#troubleshooting](./README.md#troubleshooting)

---

## 📖 Full Documentation

- **[README.md](./README.md)** - Complete reference
- **[QUICKSTART.md](./QUICKSTART.md)** - Quick overview
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Deployment details
- **[EXAMPLES.md](./EXAMPLES.md)** - Real-world examples
- **[CHECKLIST.md](./CHECKLIST.md)** - Before going live

---

## 🎯 Common Goals

### "I want to find React jobs"
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=react",
  "maxJobs": 50
}
```

### "I want high-budget jobs"
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=web+development&budget=5000-50000",
  "maxJobs": 50
}
```

### "I want to scrape many jobs"
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=python",
  "maxJobs": 200,
  "navigationTimeout": 120000,
  "retryAttempts": 3
}
```

### "I want debugging info"
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=node.js",
  "maxJobs": 10,
  "enableScreenshots": true
}
```

See [EXAMPLES.md](./EXAMPLES.md) for more!

---

## 💡 Pro Tips

1. **Start small**: Test with 5-10 jobs first
2. **Check URLs**: Verify search URL works in browser
3. **Be patient**: First run takes 20-30 seconds for startup
4. **Add delays**: Use `scrollDelay` if getting blocked
5. **Monitor logs**: Check console/logs for issues

---

## 🚀 You're Ready!

Pick a path above and start scraping. You've got this! 💪

**Questions?**
- Check [README.md](./README.md)
- See [EXAMPLES.md](./EXAMPLES.md)
- Review [DEPLOYMENT.md](./DEPLOYMENT.md)

**Problems?**
- Check Troubleshooting section above
- Enable `enableScreenshots: true` for debugging
- Review [README.md#troubleshooting](./README.md#troubleshooting)

---

Happy scraping! 🎉
