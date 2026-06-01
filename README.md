# @scraping-bot/mcp-server

MCP server for the [scraping-bot.io](https://www.scraping-bot.io) web scraping API — lets Claude scrape any webpage, extract e-commerce products, real estate listings, search results, and travel data.

## Quick Start

Get free credentials at [https://app.scraping-bot.io/register](https://app.scraping-bot.io/register) (500 credits/month, no credit card required), then add this to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "scraping-bot": {
      "command": "npx",
      "args": ["-y", "github:Sene/scraping-bot-mcp"],
      "env": {
        "SCRAPING_BOT_USERNAME": "your-username",
        "SCRAPING_BOT_API_KEY": "your-api-key"
      }
    }
  }
}
```

## Available Tools

| Tool | Description |
|------|-------------|
| `scrape_url` | Scrape any webpage and return its raw HTML |
| `scrape_retail` | Extract structured product data from e-commerce pages (Amazon, eBay, etc.) |
| `scrape_real_estate` | Extract structured listing data from real estate pages (Zillow, Rightmove, etc.) |
| `scrape_search_engine` | Get Google or Bing search results as structured JSON |
| `scrape_booking` | Extract hotel/travel structured data from booking sites (Booking.com, Airbnb, etc.) |

All tools accept an optional `options` object:

| Option | Type | Description |
|--------|------|-------------|
| `useChrome` | boolean | Use a real Chrome browser for JavaScript rendering |
| `premiumProxy` | boolean | Use premium residential proxies |
| `proxyCountry` | string | Two-letter country code for proxy location (e.g. `"US"`, `"GB"`) |
| `waitForNetworkRequests` | boolean | Wait for all network requests before returning |

`scrape_search_engine` accepts `query`, `engine` (`"google"` or `"bing"`), `country` (default `"US"`), and `lang` (default `"EN"`) instead.

## Sign Up for Free Credits

[https://app.scraping-bot.io/register](https://app.scraping-bot.io/register) — 500 free credits/month, no credit card required.

## Requirements

- Node.js 18+
