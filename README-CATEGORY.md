# ShopSimon Category Navigator

This advanced scraper navigates through ShopSimon's hierarchical category structure and collects products from all leaf categories with proper breadcrumb tagging.

## 🌳 How It Works

### **Hierarchical Category Structure**
The scraper explores categories in this pattern:
```
Men (navSubTier0)
├── Men's Accessories (navSubTier0)
│   ├── Belts & Buckles (navSubTier1)
│   │   ├── Belts (navSubTier2) ← Leaf category (scrapes products)
│   │   └── Belt Buckles (navSubTier2) ← Leaf category
│   └── Watches (navSubTier1)
│       └── Luxury Watches (navSubTier2) ← Leaf category
└── Men's Clothing (navSubTier0)
    ├── Shirts (navSubTier1)
    │   └── Dress Shirts (navSubTier2) ← Leaf category
    └── Pants (navSubTier1)
        └── Jeans (navSubTier2) ← Leaf category
```

### **Breadcrumb Tagging**
Each product gets tagged with its full category path:
```json
{
  "url": "https://shop.simon.com/product123",
  "brand": "Nike",
  "savings": 60,
  "tags": ["All", "Kids", "Girls Clothing", "Activewear"]
}
```

## 🚀 Usage

### **Basic Category Navigation**
```bash
npm run category
```

### **Configuration**
Edit `src/config.js`:
```javascript
export const SCRAPING_CONFIG = {
  minSavings: 50,        // Minimum savings percentage
  startPage: 1,          // Starting page for each category
  maxPages: 2,           // Max pages per category (0 = unlimited)
  // ... other settings
};

export const URL_TO_SCRAP = "https://shop.simon.com/collections/curated-outlet?ProductType=men&page=1"
```

## 📊 Output Structure

### **Main Results File**
`category_scraper_results_YYYY-MM-DDTHH-MM-SS.json`
```json
{
  "summary": {
    "totalCategories": 15,
    "totalProducts": 1250,
    "totalAccepted": 890,
    "totalRejected": 360,
    "categories": [
      {
        "category": "All > Kids > Girls Clothing > Activewear",
        "url": "https://shop.simon.com/collections/kids-girls-clothing-activewear",
        "tags": ["All", "Kids", "Girls Clothing", "Activewear"],
        "products": 45,
        "accepted": 32,
        "rejected": 13
      }
    ],
    "collectedAt": "2024-01-15T10:30:00.000Z"
  },
  "results": [
    {
      "category": "All > Kids > Girls Clothing > Activewear",
      "tags": ["All", "Kids", "Girls Clothing", "Activewear"],
      "url": "https://shop.simon.com/collections/kids-girls-clothing-activewear",
      "result": {
        "accepted": {
          "urls": {
            "array1": [
              {
                "url": "https://shop.simon.com/product123",
                "status": "accepted",
                "brand": "Nike",
                "savings": 60,
                "currentPrice": "$29.99",
                "originalPrice": "$75.00",
                "tags": ["All", "Kids", "Girls Clothing", "Activewear"]
              }
            ]
          },
          "summary": {
            "totalProducts": 32,
            "tags": ["All", "Kids", "Girls Clothing", "Activewear"],
            "pageRange": "Page 1 to 2"
          }
        },
        "overall": {
          "totalProducts": 45,
          "acceptedCount": 32,
          "rejectedCount": 13,
          "tags": ["All", "Kids", "Girls Clothing", "Activewear"]
        }
      }
    }
  ]
}
```

## 🔍 Navigation Process

### **Step-by-Step Process**
1. **Navigate to base URL** (e.g., Men's collection)
2. **Extract breadcrumb tags** from `#crumbUL`
3. **Find all category items** in `#filterCategory`
4. **Click each category** to expand subcategories
5. **Recursively explore** deeper levels
6. **At leaf categories** (no subcategories), scrape products
7. **Apply filters** (brand blacklist, savings percentage)
8. **Save progress** after each category

### **Console Output**
```
🚀 Starting ShopSimon Category Navigator
🌳 Starting hierarchical category navigation...
📍 Exploring category: All > Men
  ➡️ Clicked: Men's Accessories
📍 Exploring category: All > Men > Men's Accessories
  ➡️ Clicked: Belts & Buckles
📍 Exploring category: All > Men > Men's Accessories > Belts & Buckles
  ➡️ Clicked: Belts
🍃 Leaf category reached: All > Men > Men's Accessories > Belts & Buckles > Belts
🔍 Scraping products for: All > Men > Men's Accessories > Belts & Buckles > Belts
🚀 Starting scraper from page 1 with max 2 pages
➡️ Scraping page 1
  + Found 24 products on page 1
  💾 Progress saved: 24 products from page 1 to 1
✅ Collected 24 products from All > Men > Men's Accessories > Belts & Buckles > Belts
```

## ⚙️ Advanced Features

### **Smart Category Detection**
- **Automatic tier detection** (navSubTier0, navSubTier1, etc.)
- **Leaf category identification** (no subcategories)
- **Duplicate prevention** (visited categories tracking)

### **Breadcrumb Extraction**
- **Multiple extraction methods** (span tags, direct text)
- **Filtered results** (removes separators like "/")
- **Full path tracking** (maintains complete category hierarchy)

### **Progress Protection**
- **Per-category progress saving**
- **Resume capability** (can restart from any point)
- **Comprehensive error handling**

## 🎯 Use Cases

### **Complete Category Mapping**
```bash
# Explore all men's categories
export const URL_TO_SCRAP = "https://shop.simon.com/collections/curated-outlet?ProductType=men"

# Explore all women's categories  
export const URL_TO_SCRAP = "https://shop.simon.com/collections/curated-outlet?ProductType=women"

# Explore all kids' categories
export const URL_TO_SCRAP = "https://shop.simon.com/collections/curated-outlet?ProductType=kids"
```

### **Specific Category Focus**
```bash
# Start from a specific subcategory
export const URL_TO_SCRAP = "https://shop.simon.com/collections/men-accessories"
```

## 📈 Performance Tips

### **Optimization Settings**
```javascript
export const SCRAPING_CONFIG = {
  maxPages: 1,           // Limit pages per category for faster exploration
  minSavings: 70,        // Higher threshold to reduce product count
  scrollDelay: 500,      // Faster scrolling
  // ... other settings
};
```

### **Selective Scraping**
- **Set higher minSavings** to focus on best deals
- **Limit maxPages** to explore more categories quickly
- **Use brand blacklist** to skip unwanted brands

## 🔧 Troubleshooting

### **Common Issues**
1. **Category not expanding**: Wait longer for dynamic content
2. **Breadcrumb extraction fails**: Check for different HTML structures
3. **Too many products**: Increase minSavings threshold
4. **Slow performance**: Reduce maxPages or increase scrollDelay

### **Debug Mode**
Add console logs to track navigation:
```javascript
console.log(`📍 Exploring category: ${currentTags.join(" > ")}`);
console.log(`🍃 Leaf category reached: ${fullBreadcrumbPath.join(" > ")}`);
```

## 📝 Notes

- **Respectful scraping**: Includes delays between requests
- **Data integrity**: All products tagged with complete category path
- **Scalable**: Can handle unlimited category depth
- **Resumable**: Progress saved after each category
- **Comprehensive**: Explores all possible category combinations

The category navigator provides complete coverage of ShopSimon's product catalog with proper categorization and tagging! 🎯
