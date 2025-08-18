// Configuration for ShopSimon scraper

// Brand blacklist - add brands you want to ignore
export const BRAND_BLACKLIST = ["Solo Me"];

// Scraping settings
export const SCRAPING_CONFIG = {
  minSavings: 50, // Minimum savings percentage to collect
  scrollDelay: 800, // Delay between scroll steps in milliseconds
  pageLoadTimeout: 12000, // Page load timeout in milliseconds
  productLoadTimeout: 20000, // Product loading timeout in milliseconds
  minProductsPerPage: 20, // Minimum products to wait for per page
  startPage: 1, // Starting page number
  maxPages: 2, // Maximum number of pages to scrape (0 = unlimited)
};

// URL patterns for different categories
export const URL_TO_SCRAP =
  "https://shop.simon.com/collections/curated-outlet?utm_source=PO&utm_medium=Flyout&utm_campaign=PO_Collections_Outlet&ProductType=men&page=1&orderby=Discount+desc";
