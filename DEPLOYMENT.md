# Deployment Guide

This guide walks you through deploying the Upwork Jobs Scraper to Apify.

## Prerequisites

1. **Node.js 18+**: Check with `node --version`
2. **npm**: Check with `npm --version`
3. **Apify Account**: Sign up at https://apify.com
4. **Apify CLI**: Install with `npm install -g apify-cli`

## Step-by-Step Deployment

### 1. Install Apify CLI

```bash
npm install -g apify-cli
```

### 2. Authenticate with Apify

```bash
apify auth
```

This will prompt you to log in to your Apify account and generate an authentication token.

### 3. Navigate to Project Directory

```bash
cd /path/to/upwork-scraper
```

### 4. Create Apify Project (if not already done)

```bash
apify create
```

When prompted:
- **Project Name**: upwork-jobs-scraper
- **Project Type**: Node.js

### 5. Update Actor Files

Make sure these files are in your project:
- `main.js` - Entry point for Apify
- `scraper.js` - Core scraping logic
- `actor.json` - Configuration
- `Dockerfile` - Docker setup
- `package.json` - Dependencies
- `README.md` - Documentation

### 6. Test Locally

Before pushing, test the actor locally:

```bash
apify run
```

This will:
1. Build the Docker image
2. Run the actor in a container
3. Use `input.example.json` for testing

### 7. Push to Apify

```bash
apify push
```

The CLI will:
1. Build and test the Docker image
2. Push to your Apify account
3. Create/update the actor
4. Provide you with the actor URL

Example output:
```
Actor pushed to Apify.
Actor ID: YOUR_ACTOR_ID
URL: https://apify.com/yourprofile/upwork-jobs-scraper
```

### 8. Create a Task in Apify Console

1. Go to https://apify.com/my-account/actors
2. Find your new actor: "upwork-jobs-scraper"
3. Click "Create task"
4. Name it (e.g., "Scrape Node.js Jobs")
5. Add input configuration:

```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=node.js",
  "maxJobs": 50,
  "navigationTimeout": 60000,
  "retryAttempts": 2,
  "enableScreenshots": true
}
```

### 9. Run the Task

Click "Run" and monitor the execution in real-time.

## Configuration Options

### Basic Configuration

```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=node.js",
  "maxJobs": 50
}
```

### Advanced Configuration with Proxy

```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=python",
  "maxJobs": 100,
  "proxyUrl": "http://user:pass@proxy.example.com:8080",
  "navigationTimeout": 90000,
  "enableScreenshots": true,
  "retryAttempts": 3
}
```

### For Large-Scale Scraping

```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=web+development&budget=5000-20000",
  "maxJobs": 200,
  "scrollDelay": [2000, 5000],
  "navigationTimeout": 120000,
  "retryAttempts": 3,
  "enableScreenshots": false
}
```

## Updating the Actor

When you make changes to the code:

1. Update files locally
2. Test with `apify run`
3. Push again with `apify push`

The version number in `actor.json` will auto-increment.

## Monitoring Performance

In Apify Console:

1. Go to your actor page
2. View "Runs" tab to see execution history
3. Click on individual runs to see:
   - Logs and errors
   - Execution time
   - Memory usage
   - Results in dataset

## Scaling Up

### Resource Allocation

To increase actor performance, modify `actor.json`:

```json
"resources": {
  "memoryMbytes": 2048,
  "cpuCores": 2
}
```

Options:
- `memoryMbytes`: 256, 512, 1024, 2048, 4096
- `cpuCores`: 0.5, 1, 2, 4

### Parallel Execution

For multiple jobs, use Apify Webhooks to chain actors:

1. Create multiple task configurations for different searches
2. Use Apify API to trigger tasks programmatically
3. Aggregate results using webhooks

## Using the Actor API

### Run via API

```bash
curl -X POST https://api.apify.com/v2/acts/YOUR_ACTOR_ID/runs \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "startupTimeoutSecs": 300,
    "timeoutSecs": 3600,
    "input": {
      "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=node.js",
      "maxJobs": 50
    }
  }'
```

### Get Results

```bash
curl https://api.apify.com/v2/datasets/YOUR_DATASET_ID/items \
  -H "Authorization: Bearer YOUR_API_TOKEN"
```

## Troubleshooting

### Build Fails

**Error**: "Docker build failed"
- Solution: Run `apify build --force` to rebuild from scratch

### Actor Times Out

**Error**: "Actor timeout"
- Solution: Increase `navigationTimeout` or actor timeout in `actor.json`

### No Jobs Found

**Error**: Empty results
- Solution: 
  1. Verify the search URL works in a browser
  2. Check if Upwork has anti-bot protections
  3. Enable screenshots for debugging

### Memory Issues

**Error**: "Out of memory"
- Solution: Increase `memoryMbytes` in `actor.json`

### Browser Won't Start

**Error**: "Browser init failed"
- Solution:
  1. Check Dockerfile uses latest Apify image
  2. Verify all dependencies in package.json
  3. Rebuild with `apify build --force`

## Best Practices

1. **Test Locally First**: Always run `apify run` before pushing
2. **Version Control**: Use git to track changes
3. **Monitor Costs**: Check Apify pricing for your usage
4. **Rate Limit**: Add appropriate delays in scrollDelay
5. **Error Handling**: Enable screenshots during development
6. **Documentation**: Keep actor description updated
7. **Security**: Never commit API tokens or credentials

## Continuous Integration

### GitHub Integration

1. Push code to GitHub
2. Create workflow (`.github/workflows/deploy.yml`):

```yaml
name: Deploy to Apify

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install -g apify-cli
      - run: apify push
        env:
          APIFY_TOKEN: ${{ secrets.APIFY_TOKEN }}
```

3. Add `APIFY_TOKEN` secret in GitHub settings

## Support & Monitoring

### Apify Dashboard

- Monitor runs and performance
- View logs in real-time
- Manage datasets
- Check billing

### Webhooks

Set up webhooks to:
- Notify on run completion
- Trigger downstream processes
- Send results to external services

## Next Steps

1. ✅ Deploy to Apify
2. Create tasks for different search queries
3. Set up webhooks for automation
4. Integrate with your application
5. Monitor performance metrics

For more help, visit:
- Apify Docs: https://docs.apify.com
- Actor Guide: https://docs.apify.com/actors
- Support: https://apify.com/support
