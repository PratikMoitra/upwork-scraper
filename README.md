# Upwork Jobs Scraper - Apify Actor

A robust and production-ready Upwork job scraper built for Apify. Handles anti-bot protection, Cloudflare challenges, and React-rendered content with ease.

## Features

✅ **Anti-Bot Protection**: Bypasses Cloudflare and anti-bot mechanisms
✅ **Headless Compatible**: Works in containerized environments without display
✅ **Stealth Mode**: Uses puppeteer-extra-plugin-stealth for detection evasion
✅ **Realistic Behavior**: Random delays, mouse movements, and human-like scrolling
✅ **Comprehensive Data Extraction**: Extracts job titles, descriptions, budgets, skills, and more
✅ **Error Handling**: Robust retry logic and error recovery
✅ **Easy Deployment**: Ready to deploy on Apify platform
✅ **Debugging Support**: Optional screenshot capture for troubleshooting

## Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Local Setup

```bash
npm install
```

## Usage

### Apify Platform

1. Push to Apify:
```bash
apify push
```

2. Go to your Apify console and create a task with the input configuration

3. Configure the input:
```json
{
  "searchUrl": "https://www.upwork.com/nx/search/jobs/?q=node.js",
  "maxJobs": 50,
  "navigationTimeout": 60000,
  "retryAttempts": 2
}
```

### Local Development

Start the development server with Express:
```bash
npm run dev
```

Then make a POST request:
```bash
curl -X POST http://localhost:3000/scrape \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://www.upwork.com/nx/search/jobs/?q=node.js"
  }'
```

Or run the Apify actor locally:
```bash
npm start
```

## Input Configuration

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `searchUrl` | string | ✓ | - | Upwork search results URL |
| `maxJobs` | integer | | 50 | Maximum jobs to scrape (1-500) |
| `proxyUrl` | string | | null | Optional proxy URL |
| `navigationTimeout` | integer | | 60000 | Page load timeout in ms |
| `waitUntilEvent` | string | | "domcontentloaded" | Page load event to wait for |
| `scrollDelay` | array | | [1000, 3000] | Random delay between scroll actions (ms) |
| `enableScreenshots` | boolean | | false | Save debug screenshots |
| `retryAttempts` | integer | | 2 | Retry count on failure |

## Output

The actor outputs an array of job objects in the dataset:

```json
[
  {
    "index": 1,
    "jobId": "1234567890",
    "title": "Node.js Developer Needed",
    "url": "https://www.upwork.com/jobs/...",
    "description": "We are looking for an experienced Node.js developer...",
    "budget": "$5000 - $10000",
    "experienceLevel": "Intermediate",
    "postedTime": "2 hours ago",
    "skills": ["node.js", "javascript", "rest-api"],
    "proposalCount": "15 proposals",
    "rating": "4.9",
    "clientCountry": "United States",
    "scrapedAt": "2024-01-15T10:30:00.000Z"
  }
]
```

Metadata is also saved to the key-value store with:
- Timestamp of scraping
- Success status
- Total jobs scraped
- Actor version

## Upwork URL Examples

### By Skill
```
https://www.upwork.com/nx/search/jobs/?q=node.js
https://www.upwork.com/nx/search/jobs/?q=python
```

### By Category
```
https://www.upwork.com/nx/search/jobs/?q=web+development
https://www.upwork.com/nx/search/jobs/?q=mobile+app
```

### With Filters
```
https://www.upwork.com/nx/search/jobs/?q=react&budget=1000-5000
https://www.upwork.com/nx/search/jobs/?q=python&level=entry%20level
```

## Error Handling

The actor includes comprehensive error handling:

1. **Browser Initialization Failures**: Retries with backoff
2. **Navigation Timeouts**: Automatic retry with longer timeout
3. **Anti-Bot Detection**: Handles Cloudflare and WAF blocks
4. **React Loading Issues**: Waits for job elements to render
5. **Network Errors**: Graceful fallback with logging

## Debugging

### Enable Screenshots

Set `enableScreenshots: true` in your input to capture screenshots on failure. These will be saved to the key-value store.

### View Logs

Check the actor logs in Apify console for detailed execution information including:
- Browser initialization status
- Navigation progress
- Job extraction details
- Error messages and retry attempts

### Common Issues

**Issue**: "Anti-bot bypass failed"
- **Solution**: Increase `navigationTimeout` to 90000-120000ms

**Issue**: "No jobs found"
- **Solution**: Verify the search URL is correct and loads jobs in browser

**Issue**: "Cloudflare timeout"
- **Solution**: Use a proxy or wait longer (try `navigationTimeout: 120000`)

## Performance

Typical performance metrics on Apify:
- **Startup time**: 20-30 seconds
- **Per-job extraction**: 300-700ms (with delays)
- **50 jobs**: 2-5 minutes
- **Memory usage**: ~400-600 MB

## Best Practices

1. **Rate Limiting**: Add delays between requests to avoid blocks
2. **Proxy Rotation**: Use proxy services for high-volume scraping
3. **Error Recovery**: Always set `retryAttempts > 1`
4. **URL Validation**: Ensure URLs are valid Upwork search pages
5. **Testing**: Test locally before pushing to Apify

## Limitations

- Cannot extract job descriptions that require clicking "See More"
- Hidden profile information is not accessible
- Real-time proposal counts may lag
- Requires JavaScript enabled (handled automatically)

## Development

### Project Structure

```
├── main.js              # Apify actor entry point
├── scraper.js           # Core scraping logic
├── server.js            # Express development server
├── actor.json           # Apify actor configuration
├── Dockerfile           # Docker container setup
├── package.json         # Dependencies
└── README.md           # This file
```

### Adding Features

To add new features:

1. Modify `extractJobData()` in scraper.js to extract additional fields
2. Update actor.json input schema if needed
3. Test locally with `npm run dev`
4. Push to Apify with `apify push`

## Version History

### v2.0.0
- Complete rewrite for Apify platform
- Added Apify SDK integration
- Improved anti-bot handling
- Better error handling and retries
- Enhanced data extraction

### v1.0.0
- Initial release
- Basic Upwork scraper
- Express server

## License

Apache-2.0

## Support

For issues, suggestions, or questions:
1. Check the Debugging section above
2. Review Apify actor logs
3. Test the URL in a regular browser first
4. Ensure JavaScript is enabled in the page

## Disclaimer

This tool is for educational and legitimate data collection purposes only. Always respect:
- Upwork's Terms of Service
- robots.txt guidelines
- Rate limits and server load
- Copyright and privacy laws

Ensure you have proper authorization before scraping any website.
