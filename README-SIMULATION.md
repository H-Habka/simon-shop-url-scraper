# Category Navigation Simulation

This script simulates category navigation without actually scraping products. It's useful for:

- **Testing category navigation logic** without spending time on product scraping
- **Understanding the category structure** of the website
- **Debugging navigation issues** quickly
- **Planning scraping runs** by seeing which categories have products

## 🚀 **Usage**

```bash
npm run simulate
```

## 📊 **What It Does**

1. **Navigates through all category levels** just like the real scraper
2. **Identifies leaf categories** (categories with no subcategories)
3. **Checks if leaf categories have products** (without scraping them)
4. **Extracts breadcrumb tags** for each category
5. **Saves a simulation summary** with all discovered categories

## 📁 **Output Structure**

```
URL_scraper_output/
└── simulation_run_2025-08-19T03-37-00/
    └── category_simulation_summary.json
```

## 📋 **Output Format**

### **Simulation Summary File**
```json
{
  "summary": {
    "totalCategories": 15,
    "categoriesWithProducts": 12,
    "emptyCategories": 3,
    "categories": [
      {
        "category": "All, Outlet, Men, Accessories, Belts & Buckles, Belts",
        "url": "https://shop.simon.com/collections/men-accessories-belts-belt-buckles-belts",
        "tags": "All, Outlet, Men, Accessories, Belts & Buckles, Belts",
        "hasProducts": true
      }
    ],
    "simulatedAt": "2025-08-19T03-37:00.000Z"
  },
  "results": [
    {
      "category": "All, Outlet, Men, Accessories, Belts & Buckles, Belts",
      "tags": "All, Outlet, Men, Accessories, Belts & Buckles, Belts",
      "url": "https://shop.simon.com/collections/men-accessories-belts-belt-buckles-belts",
      "hasProducts": true,
      "simulatedAt": "2025-08-19T03-37:00.000Z"
    }
  ]
}
```

## 📊 **Console Output Example**

```
🚀 Starting ShopSimon Category Navigation Simulation
🌳 Starting category navigation simulation...
📁 Created simulation folder: simulation_run_2025-08-19T03-37-00
📍 Current URL: https://shop.simon.com/collections/curated-outlet?ProductType=men
🌿 Found 3 subcategories to explore
  🚀 Navigating to: Men's Accessories
📍 Current URL: https://shop.simon.com/collections/men-accessories
🌿 Found 2 subcategories to explore
  🚀 Navigating to: Belts & Buckles
🍃 Leaf category reached
🍃 URL: https://shop.simon.com/collections/men-accessories-belts-belt-buckles
🍃 Leaf tags: All, Outlet, Men, Accessories, Belts & Buckles
🍃 Has products: true
✅ Would scrape products from: All, Outlet, Men, Accessories, Belts & Buckles

📊 Category Navigation Simulation Summary:
- Total Categories Explored: 15
- Categories with Products: 12
- Empty Categories: 3
- Results saved to: simulation_run_2025-08-19T03-37-00/category_simulation_summary.json
- Simulation folder: simulation_run_2025-08-19T03-37-00

📋 Categories Explored:
1. ✅ All, Outlet, Men, Accessories, Belts & Buckles, Belts
   URL: https://shop.simon.com/collections/men-accessories-belts-belt-buckles-belts
2. ✅ All, Outlet, Men, Accessories, Watches, Luxury Watches
   URL: https://shop.simon.com/collections/men-accessories-watches-luxury-watches
3. 🍂 All, Outlet, Men, Accessories, Clothing Accessories, Handkerchiefs
   URL: https://shop.simon.com/collections/men-accessories-clothing-accessories-handkerchiefs
```

## 🎯 **Benefits**

### **1. Fast Testing**
- No product scraping = much faster execution
- Quick feedback on navigation logic
- Easy to debug category structure issues

### **2. Planning Tool**
- See which categories have products before full scraping
- Identify empty categories that can be skipped
- Plan scraping strategy based on category distribution

### **3. Debugging**
- Test category navigation without waiting for product scraping
- Verify breadcrumb extraction works correctly
- Check if category detection logic is working

### **4. Analysis**
- Understand the website's category structure
- See how many categories exist at each level
- Identify patterns in category organization

## 🔧 **Use Cases**

1. **Before Full Scraping**: Run simulation to understand the category structure
2. **Testing Changes**: Verify navigation logic changes work correctly
3. **Debugging Issues**: Isolate navigation problems from scraping problems
4. **Planning**: See which categories are worth scraping

## ⚡ **Performance**

- **Much faster** than full scraping (no product extraction)
- **Lightweight** - only navigates and checks for products
- **Efficient** - skips already visited categories
- **Safe** - doesn't trigger any anti-bot measures

Perfect for quick testing and understanding the website structure! 🚀
