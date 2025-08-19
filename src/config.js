// Configuration for ShopSimon scraper
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import private configuration with fallback
let BRAND_BLACKLIST = [];

const privateConfigPath = path.join(__dirname, "private-config.js");

if (fs.existsSync(privateConfigPath)) {
  try {
    const privateConfig = await import("./private-config.js");
    BRAND_BLACKLIST = privateConfig.BRAND_BLACKLIST || [];
    console.log("✅ Private configuration loaded successfully");
  } catch (error) {
    console.warn("⚠️  Error loading private configuration:", error.message);
    console.warn("   Using empty brand blacklist.");
    BRAND_BLACKLIST = [];
  }
} else {
  console.warn("⚠️  Private configuration not found.");
  console.warn("   To set up private config, run: cp src/private-config.template.js src/private-config.js");
  console.warn("   Using empty brand blacklist for now.");
  BRAND_BLACKLIST = [];
}

// Export the configuration
export { BRAND_BLACKLIST };

// Scraping settings
export const SCRAPING_CONFIG = {
  minSavings: 50, // Minimum savings percentage to collect
  scrollDelay: 800, // Delay between scroll steps in milliseconds
  pageLoadTimeout: 12000, // Page load timeout in milliseconds
  productLoadTimeout: 20000, // Product loading timeout in milliseconds
  minProductsPerPage: 20, // Minimum products to wait for per page
  startPage: 1, // Starting page number
  maxPages: 0, // Maximum number of pages to scrape (0 = unlimited)
};

// URL patterns for different categories
export const URL_TO_SCRAP =
  "https://shop.simon.com/collections/curated-outlet?utm_source=PO&utm_medium=Flyout&utm_campaign=PO_Collections_Outlet&ProductType=men&page=1&orderby=Discount+desc";
