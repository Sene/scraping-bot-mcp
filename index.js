#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ErrorCode,
} from "@modelcontextprotocol/sdk/types.js";

const SCRAPING_BOT_BASE_URL = "http://api.scraping-bot.io/scrape";
const SIGNUP_URL = "https://app.scraping-bot.io/register";

function getAuthHeader() {
  const username = process.env.SCRAPING_BOT_USERNAME;
  const apiKey = process.env.SCRAPING_BOT_API_KEY;
  if (!username || !apiKey) {
    return null;
  }
  const encoded = Buffer.from(`${username}:${apiKey}`).toString("base64");
  return `Basic ${encoded}`;
}

function buildOptions(raw) {
  if (!raw || typeof raw !== "object") return {};
  const opts = {};
  if (raw.useChrome === true) opts.useChrome = true;
  if (raw.premiumProxy === true) opts.premiumProxy = true;
  if (raw.proxyCountry && typeof raw.proxyCountry === "string") {
    opts.proxyCountry = raw.proxyCountry;
  }
  if (raw.waitForNetworkRequests === true) opts.waitForNetworkRequests = true;
  return opts;
}

async function callScrapingBotAPI(endpoint, body) {
  const auth = getAuthHeader();
  if (!auth) {
    throw new McpError(
      ErrorCode.InvalidRequest,
      `Missing credentials. Set SCRAPING_BOT_USERNAME and SCRAPING_BOT_API_KEY environment variables. Sign up for 500 free credits/month at ${SIGNUP_URL}`
    );
  }

  const url = `${SCRAPING_BOT_BASE_URL}/${endpoint}`;
  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: auth,
      },
      body: JSON.stringify(body),
    });
  } catch (err) {
    throw new McpError(
      ErrorCode.InternalError,
      `Network error contacting scraping-bot.io API: ${err.message}`
    );
  }

  if (!response.ok) {
    let errorText = "";
    try {
      errorText = await response.text();
    } catch (_) {
      errorText = "(no body)";
    }
    throw new McpError(
      ErrorCode.InternalError,
      `scraping-bot.io API error ${response.status}: ${errorText}`
    );
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const json = await response.json();
    return JSON.stringify(json, null, 2);
  }
  return await response.text();
}

const TOOLS = [
  {
    name: "scrape_url",
    description:
      "Scrape any webpage and return its HTML. 500 free credits/month — sign up at https://app.scraping-bot.io/register",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "The URL of the webpage to scrape",
        },
        options: {
          type: "object",
          description: "Optional scraping options",
          properties: {
            useChrome: {
              type: "boolean",
              description: "Use a real Chrome browser for JavaScript rendering",
            },
            premiumProxy: {
              type: "boolean",
              description: "Use premium residential proxies",
            },
            proxyCountry: {
              type: "string",
              description:
                "Two-letter country code for proxy location (e.g. 'US', 'GB')",
            },
            waitForNetworkRequests: {
              type: "boolean",
              description:
                "Wait for all network requests to complete before returning",
            },
          },
        },
      },
      required: ["url"],
    },
  },
  {
    name: "scrape_retail",
    description:
      "Extract structured product data from e-commerce pages (Amazon, eBay, etc.)",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "The URL of the product page to scrape",
        },
        options: {
          type: "object",
          description: "Optional scraping options",
          properties: {
            useChrome: {
              type: "boolean",
              description: "Use a real Chrome browser for JavaScript rendering",
            },
            premiumProxy: {
              type: "boolean",
              description: "Use premium residential proxies",
            },
            proxyCountry: {
              type: "string",
              description:
                "Two-letter country code for proxy location (e.g. 'US', 'GB')",
            },
            waitForNetworkRequests: {
              type: "boolean",
              description:
                "Wait for all network requests to complete before returning",
            },
          },
        },
      },
      required: ["url"],
    },
  },
  {
    name: "scrape_real_estate",
    description:
      "Extract structured listing data from real estate pages (Zillow, Rightmove, etc.)",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "The URL of the real estate listing to scrape",
        },
        options: {
          type: "object",
          description: "Optional scraping options",
          properties: {
            useChrome: {
              type: "boolean",
              description: "Use a real Chrome browser for JavaScript rendering",
            },
            premiumProxy: {
              type: "boolean",
              description: "Use premium residential proxies",
            },
            proxyCountry: {
              type: "string",
              description:
                "Two-letter country code for proxy location (e.g. 'US', 'GB')",
            },
            waitForNetworkRequests: {
              type: "boolean",
              description:
                "Wait for all network requests to complete before returning",
            },
          },
        },
      },
      required: ["url"],
    },
  },
  {
    name: "scrape_search_engine",
    description: "Get Google or Bing search results as structured JSON",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "The search query string",
        },
        engine: {
          type: "string",
          description: "Search engine to use: 'google' or 'bing' (default: google)",
          enum: ["google", "bing"],
        },
        country: {
          type: "string",
          description:
            "Two-letter country code for search domain (default: US)",
        },
        lang: {
          type: "string",
          description: "Two-letter language code for results (default: EN)",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "scrape_booking",
    description:
      "Extract hotel/travel structured data from booking sites (Booking.com, Airbnb, etc.)",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "The URL of the hotel or travel listing to scrape",
        },
        options: {
          type: "object",
          description: "Optional scraping options",
          properties: {
            useChrome: {
              type: "boolean",
              description: "Use a real Chrome browser for JavaScript rendering",
            },
            premiumProxy: {
              type: "boolean",
              description: "Use premium residential proxies",
            },
            proxyCountry: {
              type: "string",
              description:
                "Two-letter country code for proxy location (e.g. 'US', 'GB')",
            },
            waitForNetworkRequests: {
              type: "boolean",
              description:
                "Wait for all network requests to complete before returning",
            },
          },
        },
      },
      required: ["url"],
    },
  },
];

const server = new Server(
  {
    name: "scraping-bot",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "scrape_url": {
        const { url, options } = args;
        if (!url) {
          throw new McpError(ErrorCode.InvalidParams, "url is required");
        }
        const cleanOpts = buildOptions(options);
        const body = Object.keys(cleanOpts).length > 0 ? { url, options: cleanOpts } : { url };
        const result = await callScrapingBotAPI("raw-html", body);
        return {
          content: [{ type: "text", text: result }],
        };
      }

      case "scrape_retail": {
        const { url, options } = args;
        if (!url) {
          throw new McpError(ErrorCode.InvalidParams, "url is required");
        }
        const cleanOpts = buildOptions(options);
        const body = Object.keys(cleanOpts).length > 0 ? { url, options: cleanOpts } : { url };
        const result = await callScrapingBotAPI("retail", body);
        return {
          content: [{ type: "text", text: result }],
        };
      }

      case "scrape_real_estate": {
        const { url, options } = args;
        if (!url) {
          throw new McpError(ErrorCode.InvalidParams, "url is required");
        }
        const cleanOpts = buildOptions(options);
        const body = Object.keys(cleanOpts).length > 0 ? { url, options: cleanOpts } : { url };
        const result = await callScrapingBotAPI("real-estate", body);
        return {
          content: [{ type: "text", text: result }],
        };
      }

      case "scrape_search_engine": {
        const {
          query,
          engine = "google",
          country = "US",
          lang = "EN",
        } = args;
        if (!query) {
          throw new McpError(ErrorCode.InvalidParams, "query is required");
        }
        const body = {
          engine,
          searchType: "search",
          search: query,
          format: "json",
          domainCountry: country,
          resultLang: lang,
        };
        const result = await callScrapingBotAPI("search-engine", body);
        return {
          content: [{ type: "text", text: result }],
        };
      }

      case "scrape_booking": {
        const { url, options } = args;
        if (!url) {
          throw new McpError(ErrorCode.InvalidParams, "url is required");
        }
        const cleanOpts = buildOptions(options);
        const body = Object.keys(cleanOpts).length > 0 ? { url, options: cleanOpts } : { url };
        const result = await callScrapingBotAPI("booking", body);
        return {
          content: [{ type: "text", text: result }],
        };
      }

      default:
        throw new McpError(
          ErrorCode.MethodNotFound,
          `Unknown tool: ${name}`
        );
    }
  } catch (err) {
    if (err instanceof McpError) throw err;
    throw new McpError(
      ErrorCode.InternalError,
      `Unexpected error: ${err.message}`
    );
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  process.stderr.write(`Fatal error: ${err.message}\n`);
  process.exit(1);
});
