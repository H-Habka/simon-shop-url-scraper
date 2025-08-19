# ShopSimon Organized Category Scraper

This enhanced scraper organizes all category scraping runs into dedicated folders and provides tools to combine products into unified files.

## 🗂️ **Organized File Structure**

### **Run-Based Organization**
Each category scraping run creates its own folder:
```
URL_scraper_output/
├── category_run_2025-08-19T03-37-00/
│   ├── category_scraper_summary.json
│   ├── scrapper_progress_2025-08-19T03-37-00_start1.json
│   ├── scrapper_progress_2025-08-19T03-37-05_start1.json
│   ├── scrapper_progress_2025-08-19T03-37-10_start1.json
│   └── combined_products_category_run_2025-08-19T03-37-00.json
└── category_run_2025-08-19T04-15-30/
    ├── category_scraper_summary.json
    ├── scrapper_progress_2025-08-19T04-15-30_start1.json
    └── combined_products_category_run_2025-08-19T04-15-30.json
```

**Note**: Product files are only saved inside the run folder, not in the main output directory.

## 🚀 **Usage**

### **1. Run Category Scraper**
```bash
npm run category
```

This will:
- Create a new run folder (e.g., `category_run_2025-08-19T03-37-00`)
- Navigate through all category levels
- Save product files for each leaf category (inside the run folder only)
- Create a summary file with overall statistics

### **2. Combine Products (After Scraping)**
```bash
npm run combine <run_folder_name>
```

Example:
```bash
npm run combine category_run_2025-08-19T03-37-00
```

This will:
- Read all category files in the specified run folder
- Extract all products from each category
- Combine them into a unified products file
- Chunk products into arrays of 1000 products each

## 📁 **File Types**

### **Individual Product Files**
- **Format**: `scrapper_progress_<DateTime>_start<PageNumber>.json`
- **Content**: Product data from each category scraping session
- **Structure**:
```json
{
  "accepted": {
    "urls": {
      "array1": [/* products */],
      "array2": [/* products */]
    },
    "summary": {
      "totalProducts": 150,
      "brandType": "men accessories belts belt buckles belts",
      "minSavings": 50,
      "pageRange": "Page 1 to 2",
      "tags": "All, Outlet, Men, Accessories, Belts & Buckles, Belts",
      "collectedAt": "2025-08-19T03:37:00.000Z"
    }
  },
  "overall": {
    "totalProducts": 200,
    "acceptedCount": 150,
    "rejectedCount": 50
  }
}
```

### **Summary File**
- **Format**: `category_scraper_summary.json`
- **Content**: Overview of the entire scraping run
- **Structure**:
```json
{
  "summary": {
    "totalCategories": 15,
    "totalProducts": 1250,
    "totalAccepted": 890,
    "totalRejected": 360,
    "categories": [/* list of categories */],
    "collectedAt": "2025-08-19T03:37:00.000Z"
  },
  "results": [/* all category results */]
}
```

### **Combined Products File**
- **Format**: `combined_products_<run_folder>.json`
- **Content**: All products from all product files, chunked into arrays of 1000
- **Structure**:
```json
{
  "summary": {
    "totalCategories": 15,
    "totalProducts": 1250,
    "totalAccepted": 890,
    "totalRejected": 360,
    "totalArrays": 2,
    "productsPerArray": 1000,
    "runFolder": "category_run_2025-08-19T03-37-00",
    "combinedAt": "2025-08-19T04:00:00.000Z"
  },
  "products": {
    "array1": [
      {
        "url": "https://shop.simon.com/product123",
        "brand": "Nike",
        "savings": 60,
        "currentPrice": "$29.99",
        "originalPrice": "$75.00",
        "tags": "All, Outlet, Men, Accessories, Belts & Buckles, Belts",
        "category": "All, Outlet, Men, Accessories, Belts & Buckles, Belts",
        "categoryUrl": "https://shop.simon.com/collections/men-accessories-belts-belt-buckles-belts",
        "scrapedAt": "2025-08-19T03:37:00.000Z"
      }
      // ... 999 more products
    ],
    "array2": [
      // ... next 1000 products
    ]
  }
}
```

## 🔧 **Configuration**

### **Scraping Settings** (`src/config.js`)
```javascript
export const SCRAPING_CONFIG = {
  minSavings: 50,        // Minimum savings percentage
  startPage: 1,          // Starting page for each category
  maxPages: 2,           // Max pages per category (0 = unlimited)
  scrollDelay: 800,      // Delay between scroll steps
  pageLoadTimeout: 12000, // Page load timeout
  productLoadTimeout: 20000, // Product loading timeout
  minProductsPerPage: 20 // Minimum products to wait for per page
};
```

### **URL Configuration**
```javascript
export const URL_TO_SCRAP = "https://shop.simon.com/collections/curated-outlet?ProductType=men&page=1"
```

## 📊 **Workflow Example**

### **Step 1: Run Category Scraper**
```bash
npm run category
```

**Output:**
```
🌳 Starting hierarchical category navigation...
📁 Created run folder: category_run_2025-08-19T03-37-00
📍 Current URL: https://shop.simon.com/collections/curated-outlet?ProductType=men
🌿 Found 3 subcategories to explore
  🚀 Navigating to: Men's Accessories
🍃 Leaf category reached
🍃 Leaf tags: All, Outlet, Men, Accessories, Belts & Buckles, Belts
💾 Progress saved: 24 products from page 1 to 2
✅ Collected 24 products from All, Outlet, Men, Accessories, Belts & Buckles, Belts

📊 Category Navigation Summary:
- Total Categories Explored: 15
- Total Products Found: 1250
- Total Accepted: 890
- Total Rejected: 360
- Results saved to: category_run_2025-08-19T03-37-00/category_scraper_summary.json
- Run folder: category_run_2025-08-19T03-37-00
```

### **Step 2: Combine Products**
```bash
npm run combine category_run_2025-08-19T03-37-00
```

**Output:**
```
🔄 Starting product combination process...
📁 Processing run folder: category_run_2025-08-19T03-37-00
📋 Found 15 product files
  📦 scrapper_progress_2025-08-19T03-37-00_start1.json: 24 products
  📦 scrapper_progress_2025-08-19T03-37-05_start1.json: 45 products
  📦 scrapper_progress_2025-08-19T03-37-10_start1.json: 67 products

📊 Product Collection Summary:
- Total Categories: 15
- Total Products: 1250
- Total Accepted: 890
- Total Rejected: 360

✅ Successfully combined products!
- Combined file: category_run_2025-08-19T03-37-00/combined_products_category_run_2025-08-19T03-37-00.json
- Total arrays: 2
- Products per array: 1000
- Total products combined: 1250
```

## 🎯 **Benefits**

### **1. Organized Storage**
- Each run is isolated in its own folder
- Easy to track different scraping sessions
- No file conflicts between runs

### **2. Individual Category Access**
- Access products from specific categories
- Debug individual category issues
- Analyze category-specific data

### **3. Unified Product Access**
- Single file with all products
- Consistent 1000-product arrays
- Easy to import into databases or spreadsheets

### **4. Metadata Preservation**
- Each product retains its category information
- Timestamps for tracking when products were scraped
- Complete breadcrumb tags for categorization

### **5. Scalability**
- Handle large numbers of categories
- Process thousands of products efficiently
- Maintain performance with chunked arrays

## 🔍 **Troubleshooting**

### **Common Issues**

1. **Run folder not found**
   - Ensure the category scraper completed successfully
   - Check the exact folder name in the console output

2. **No products found**
   - Verify the scraping configuration
   - Check if categories have products
   - Review the category summary file

3. **Memory issues with large datasets**
   - The chunked approach (1000 products per array) helps with memory management
   - Process arrays individually if needed

### **Debug Mode**
Add console logs to track the process:
```javascript
console.log(`Processing category: ${categoryData.category}`);
console.log(`Products in category: ${categoryProducts.length}`);
```

The organized approach provides a clean, scalable solution for category-based product scraping! 🚀
