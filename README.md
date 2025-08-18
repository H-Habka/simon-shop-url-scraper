# ShopSimon Product URL Collector

This scraper collects product URLs from ShopSimon's outlet collections based on savings percentage and brand filtering. It now saves ALL products (both accepted and rejected) with detailed rejection reasons.

## Features

- ✅ Collects product URLs from ShopSimon outlet collections
- ✅ Filters products by minimum savings percentage
- ✅ Brand blacklist functionality to ignore specific brands
- ✅ **NEW**: Saves ALL products (accepted and rejected) with rejection reasons
- ✅ **NEW**: URL-based pagination (manual page increment)
- ✅ Handles pagination automatically
- ✅ Saves progress after each page with static filename
- ✅ Configurable settings via `config.js`
- ✅ Detailed rejection analysis and reporting

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure the scraper by editing `src/config.js`:
   - Add brands to `BRAND_BLACKLIST` that you want to ignore
   - Adjust `minSavings` percentage (default: 50%)
   - Modify other scraping settings as needed

## Usage

### Basic Usage
```bash
npm start
```

### Configuration Options

Edit `src/config.js` to customize:

- **Brand Blacklist**: Add brands you want to skip
- **Minimum Savings**: Set the minimum discount percentage to collect
- **URL Patterns**: Change target categories (men, women, kids)

### Example Configuration
```javascript
export const BRAND_BLACKLIST = [
  "Nike",
  "Adidas", 
  "Puma",
  "Under Armour"
];

export const SCRAPING_CONFIG = {
  minSavings: 60, // Only collect products with 60%+ savings
  startPage: 1, // Starting page number
  maxPages: 10, // Maximum pages to scrape (0 = unlimited)
  scrollDelay: 1000,
  // ... other settings
};
```

## Output

The scraper saves progress to `URL_scraper_output/scrapper_progress_YYYY-MM-DDTHH-MM-SS_startX.json` after each page with the following structure:

```json
{
  "accepted": {
    "urls": {
      "array1": [
        {
          "url": "https://shop.simon.com/product1",
          "status": "accepted",
          "reason": "Meets all criteria",
          "brand": "Brand Name",
          "savings": 75,
          "currentPrice": "$29.99",
          "originalPrice": "$120.00"
        }
      ]
    },
    "summary": {
      "totalProducts": 150,
      "brandType": "curated outlet",
      "minSavings": 50,
      "pageRange": "Page 1 to 5",
      "collectedAt": "2024-01-15T10:30:00.000Z"
    }
  },
  "rejected": {
    "products": {
      "array1": [
        {
          "url": "https://shop.simon.com/product2",
          "status": "rejected",
          "reason": "Brand \"Nike\" is blacklisted; Savings 30% is below minimum 50%",
          "brand": "Nike",
          "savings": 30,
          "currentPrice": "$45.99",
          "originalPrice": "$65.00"
        }
      ]
    },
    "summary": {
      "totalProducts": 75,
      "brandType": "curated outlet",
      "minSavings": 50,
      "pageRange": "Page 1 to 5",
      "collectedAt": "2024-01-15T10:30:00.000Z"
    }
  },
  "overall": {
    "totalProducts": 225,
    "acceptedCount": 150,
    "rejectedCount": 75,
    "brandType": "curated outlet",
    "minSavings": 50,
    "pageRange": "Page 1 to 5",
    "collectedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

## Rejection Reasons

Products can be rejected for the following reasons:

1. **Brand Blacklist**: Product brand is in the blacklist
2. **Insufficient Savings**: Savings percentage is below the minimum threshold
3. **No Savings Data**: Product doesn't have savings information
4. **No URL**: Product link is missing or invalid

## Selectors Used

- **Product Container**: `#SearchMain`
- **Product Cards**: `.product-item`
- **Brand Names**: `.brandName`
- **Savings Percentage**: `.grid-product__price--savings`
- **Current Price**: `.grid-product__price b`
- **Original Price**: `.grid-product__price--original`
- **Pagination**: URL-based (page parameter increment)

## Console Output

The scraper now provides detailed console output:

```
🚀 Starting ShopSimon URL collector
🚀 Starting scraper from page 1 with max 10 pages
➡️ Scraping page 1
  + Found 24 products on this page
  + Accepted: 15
  + Rejected: 9
  + Clicking next page: 2
➡️ Scraping page 2
  + Found 24 products on this page
  + Accepted: 18
  + Rejected: 6
  + No more pages to scrape
  💾 Progress saved: 24 products from page 1 to 1
  💾 Progress saved: 48 products from page 1 to 2
✅ Saved 48 total products to scrapper_progress_2024-01-15T10-30-00_start1.json
📊 Summary: 33 accepted, 15 rejected

📊 Collection Summary:
- Total Products Found: 48
- Accepted Products: 33
- Rejected Products: 15
- Category: curated outlet
- Minimum Savings: 50%

📋 Rejection Reasons Summary:
  - Brand "Nike" is blacklisted: 8 products
  - Savings 30% is below minimum 50%: 5 products
  - No savings information available: 2 products
```

## Troubleshooting

1. **No products found**: Check if the selectors have changed on the website
2. **Pagination issues**: Verify the pagination structure hasn't changed
3. **Slow performance**: Adjust `scrollDelay` in config
4. **Missing savings data**: Some products might not have savings information
5. **Click navigation fails**: The scraper will fall back to URL extraction

## Notes

- The scraper uses Playwright for browser automation
- Runs in non-headless mode by default (visible browser)
- Handles popups and cookie notices automatically
- **NEW**: Uses URL-based pagination by incrementing page parameter
- **NEW**: Saves progress after each page to prevent data loss
- Respects website's robots.txt and terms of service
- All products are saved regardless of acceptance status for analysis
