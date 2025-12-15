# Usage Examples

Real-world examples of how to use the Upwork Jobs Scraper.

## Example 1: Basic Job Search

Scrape the first 30 Node.js jobs:

**Input:**
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=node.js",
  "maxJobs": 30
}
```

**Expected Output:**
- 30 job objects with titles, descriptions, budgets, and skills
- Execution time: ~2-3 minutes

---

## Example 2: High-Budget Projects

Find high-paying opportunities:

**Input:**
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=full+stack+development&budget=10000-50000",
  "maxJobs": 50,
  "navigationTimeout": 90000,
  "retryAttempts": 3
}
```

**Use Case:**
- Targeting premium clients
- Filtering projects over $10,000

---

## Example 3: Specific Skills Combination

Search for jobs requiring multiple specific skills:

**Input:**
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=react+node.js+postgresql",
  "maxJobs": 75,
  "scrollDelay": [1500, 3500]
}
```

**Use Case:**
- Finding full-stack opportunities
- MERN stack projects

---

## Example 4: Entry-Level Opportunities

Find beginner-friendly projects:

**Input:**
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=web+development&level=entry%20level",
  "maxJobs": 100
}
```

**Use Case:**
- Job seekers building portfolio
- Learning real-world projects

---

## Example 5: Urgent/Hot Jobs

Scrape newest job postings:

**Input:**
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=javascript&sort=recency",
  "maxJobs": 50,
  "navigationTimeout": 60000
}
```

**Use Case:**
- Getting first-mover advantage
- Quick response to new opportunities

---

## Example 6: High-Volume Proxy Scraping

For large-scale data collection with proxy:

**Input:**
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=software+development",
  "maxJobs": 250,
  "proxyUrl": "http://user:password@proxy.company.com:8080",
  "navigationTimeout": 120000,
  "scrollDelay": [2000, 5000],
  "retryAttempts": 3,
  "enableScreenshots": false
}
```

**Resources:**
- Increase memory to 2048 MB
- Use CPUs: 2
- Expected time: 10-15 minutes

---

## Example 7: Development/Debug Mode

When building integrations or testing:

**Input:**
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=node.js",
  "maxJobs": 5,
  "navigationTimeout": 60000,
  "enableScreenshots": true,
  "retryAttempts": 2
}
```

**Benefits:**
- Screenshots saved for debugging
- Smaller job count for faster testing
- Retry on failures

---

## Example 8: Remote-Only Jobs

Find remote opportunities:

**Input:**
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=remote+software+engineer",
  "maxJobs": 50
}
```

**Note:** Some filters may be in URL parameters or require JavaScript interaction.

---

## Example 9: Fixed-Price vs Hourly

Scrape fixed-price projects:

**Input:**
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=web+design&type=fixed",
  "maxJobs": 40
}
```

**Alternative for Hourly:**
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=consulting&type=hourly",
  "maxJobs": 40
}
```

---

## Example 10: Competitive Analysis

Track competitor activity/skills:

**Input:**
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=machine+learning+python",
  "maxJobs": 100,
  "navigationTimeout": 90000
}
```

**Analysis Steps:**
1. Extract skill requirements
2. Count skill frequency
3. Analyze budget ranges
4. Identify trends

---

## Batch Processing Multiple Searches

**Scenario:** Scrape 5 different skill categories

**Method 1: Sequential Tasks**

Create 5 separate Apify tasks:
1. "React Jobs"
2. "Vue Jobs"
3. "Angular Jobs"
4. "Svelte Jobs"
5. "Next.js Jobs"

Run each and collect datasets.

**Method 2: Using Webhooks**

Create a master task that triggers sub-tasks using Apify API.

---

## Exporting Results

### To CSV

After scraping, in Apify:
1. Go to Dataset
2. Click "Download" → "CSV"

### To JSON

```bash
curl "https://api.apify.com/v2/datasets/YOUR_DATASET_ID/items?format=json" \
  -H "Authorization: Bearer YOUR_API_TOKEN" > results.json
```

### To Google Sheets

1. Export as CSV
2. Open Google Sheets
3. Import CSV file

### To Database

Use Apify API to connect to your database:

```javascript
const results = await fetch(
  `https://api.apify.com/v2/datasets/${datasetId}/items`,
  { headers: { Authorization: `Bearer ${token}` } }
).then(r => r.json());

// Insert into your database
await db.collection('jobs').insertMany(results);
```

---

## Integration Examples

### With Slack

Send results to Slack via webhook:

```javascript
const jobs = await fetchApifyResults();
const message = `Scraped ${jobs.length} jobs with avg budget $${avgBudget}`;

await fetch(process.env.SLACK_WEBHOOK, {
  method: 'POST',
  body: JSON.stringify({ text: message })
});
```

### With Email

Send digest of top opportunities:

```javascript
const jobs = await fetchApifyResults();
const topJobs = jobs.sort((a, b) => parseBudget(b.budget) - parseBudget(a.budget)).slice(0, 5);

await sendEmail({
  to: 'user@example.com',
  subject: 'Top 5 Opportunities',
  html: generateHTML(topJobs)
});
```

### With Discord Bot

Post to Discord channel:

```javascript
const jobs = await fetchApifyResults();
jobs.forEach(job => {
  discordChannel.send(`**${job.title}**\n${job.url}\n$${job.budget}`);
});
```

---

## Scheduled Scraping

### Daily Search

Use GitHub Actions or Apify Scheduler:

```yaml
schedule:
  - cron: '0 9 * * *'  # Every day at 9 AM
```

### Weekly Report

```javascript
// Run every Monday at 8 AM
const schedule = {
  dayOfWeek: 1,  // Monday
  hour: 8
};
```

---

## Performance Tips

1. **Reduce maxJobs** for faster testing: Start with 10-20
2. **Increase scrollDelay** for problematic sites: `[3000, 5000]`
3. **Use smaller batches** for reliable scraping: 50 jobs per run
4. **Cache results** if running same search multiple times
5. **Use proxy rotation** for large volumes

---

## Error Handling Patterns

### Retry Logic

```javascript
const runScraper = async (url, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await scraperActor.run({ searchUrl: url });
    } catch (err) {
      console.log(`Attempt ${i + 1} failed: ${err.message}`);
      if (i === maxRetries - 1) throw err;
      await new Promise(r => setTimeout(r, 5000 * (i + 1)));
    }
  }
};
```

### Fallback URLs

```javascript
const primaryUrls = [
  'https://www.upwork.com/nx/search/jobs/?q=react',
  'https://www.upwork.com/nx/search/jobs/?q=vue',
];

const runWithFallback = async () => {
  for (const url of primaryUrls) {
    try {
      return await runScraper(url);
    } catch (err) {
      console.log(`Failed for ${url}, trying next...`);
    }
  }
};
```

---

## Cost Optimization

For large-scale scraping:

1. **Reduce runs**: Use proxies to avoid blocks
2. **Minimize memory**: 512 MB for small volumes
3. **Batch operations**: 100 jobs per run instead of 10
4. **Schedule off-peak**: Run during low-demand hours
5. **Monitor usage**: Track spend in Apify dashboard

---

## Troubleshooting Examples

### Problem: "Too many jobs, timeout"

**Solution:**
```json
{
  "searchUrl": "...",
  "maxJobs": 100,
  "navigationTimeout": 120000,
  "scrollDelay": [2000, 4000]
}
```

### Problem: "Getting blocked"

**Solution:**
```json
{
  "searchUrl": "...",
  "proxyUrl": "http://proxy:8080",
  "scrollDelay": [3000, 5000],
  "retryAttempts": 3
}
```

### Problem: "Invalid data"

**Solution:**
- Enable screenshots: `"enableScreenshots": true`
- Reduce maxJobs to isolate issue
- Check screenshot in Apify logs

---

## Questions?

See:
- [README.md](./README.md) - Full documentation
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment guide
- [QUICKSTART.md](./QUICKSTART.md) - Quick start
