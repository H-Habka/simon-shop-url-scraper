import { collectProductUrls } from "./URLs_collector.js";
import { SCRAPING_CONFIG } from "./config.js";
import fs from "fs";
import path from "path";

export class CategoryNavigator {
  constructor(page, domain) {
    this.page = page;
    this.domain = domain;
    this.visitedCategories = new Set();
    this.results = [];
  }

  async navigateAndScrape(baseUrl, minSavings, startPage, maxPages) {
    console.log("🌳 Starting hierarchical category navigation...");
    
    // Create run-specific folder
    const runDateTime = new Date().toISOString().replace(/[:.]/g, "-").split(".")[0];
    this.runFolder = `category_run_${runDateTime}`;
    this.runPath = path.join("URL_scraper_output", this.runFolder);
    
    // Create the run folder
    if (!fs.existsSync("URL_scraper_output")) {
      fs.mkdirSync("URL_scraper_output", { recursive: true });
    }
    if (!fs.existsSync(this.runPath)) {
      fs.mkdirSync(this.runPath, { recursive: true });
    }
    
    console.log(`📁 Created run folder: ${this.runFolder}`);
    
    // Navigate to the base URL first
    await this.page.goto(baseUrl, {
      waitUntil: "domcontentloaded",
      timeout: SCRAPING_CONFIG.pageLoadTimeout,
    });

    // Start the recursive navigation
    await this.exploreCategories(baseUrl, minSavings, startPage, maxPages, true);
    
    return this.results;
  }

    async exploreCategories(currentUrl, minSavings, startPage, maxPages, isInitialNavigation = false) {
    try {
      // Only navigate if this is the initial call or if we're not already on the current URL
      if (isInitialNavigation) {
        await this.page.goto(currentUrl, {
          waitUntil: "domcontentloaded",
          timeout: SCRAPING_CONFIG.pageLoadTimeout,
        });
      }

      // Wait for the category filter to load
      await this.page.waitForSelector("#filterCategory", { timeout: 10000 });

      console.log(`📍 Current URL: ${currentUrl}`);

      // Get all category items at current level
      const categoryItems = await this.getCategoryItems();

      console.log(`📍 Category items: ${categoryItems.length}`);

      // If no subcategories, this is a leaf category - check for products and scrape
      if (categoryItems.length === 0) {
        console.log(`🍃 Leaf category reached`);
        console.log(`🍃 URL: ${currentUrl}`);
        
        // Get breadcrumb tags only when we reach the leaf category
        const leafTags = await this.extractBreadcrumbTags();
        console.log(`🍃 Leaf tags: ${leafTags}`);
        
        // Check if there are products on this leaf category
        const hasProducts = await this.checkForProducts();
        console.log(`🍃 Has products: ${hasProducts}`);
        
        if (hasProducts) {
          await this.scrapeCategoryProducts(currentUrl, minSavings, startPage, maxPages, leafTags);
        } else {
          console.log(`🍂 Empty leaf category: ${leafTags}`);
        }
        return;
      }

      console.log(`🌿 Found ${categoryItems.length} subcategories to explore`);

              // Explore each subcategory
        for (const item of categoryItems) {
          const categoryUrl = `${this.domain}${item.href}`;
          
          // Skip if already visited
          if (this.visitedCategories.has(categoryUrl)) {
            console.log(`⏭️ Skipping already visited: ${item.text}`);
            continue;
          }

          this.visitedCategories.add(categoryUrl);
          
          // Navigate to the category page first
          console.log(`  🚀 Navigating to: ${item.text}`);
          await this.page.goto(categoryUrl, {
            waitUntil: "domcontentloaded",
            timeout: SCRAPING_CONFIG.pageLoadTimeout,
          });
          
          // Wait for the page to load and check for subcategories
          await this.page.waitForTimeout(2000);
          
                    // Recursively explore this subcategory (not initial navigation)
           await this.exploreCategories(
             categoryUrl, 
             minSavings, 
             startPage, 
             maxPages,
             false
           );
        }

    } catch (error) {
      console.error(`❌ Error exploring category ${currentUrl}:`, error.message);
    }
  }

  async getCategoryItems() {
    return await this.page.evaluate(() => {
      const filterCategory = document.querySelector("#filterCategory");
      if (!filterCategory) {
        console.log("No #filterCategory found");
        return [];
      }

      const items = [];
      const categoryItems = filterCategory.querySelectorAll("li");

      console.log(`Found ${categoryItems.length} category items`);

      // Find the current active tier level
      let currentTier = -1;
      categoryItems.forEach((item) => {
        if (item.querySelector("a.activeType")) {
          if (item.className.includes("navSubTier0")) currentTier = 0;
          else if (item.className.includes("navSubTier1")) currentTier = 1;
          else if (item.className.includes("navSubTier2")) currentTier = 2;
          else if (item.className.includes("navSubTier3")) currentTier = 3;
        }
      });

      console.log(`Current active tier: ${currentTier}`);

      categoryItems.forEach((item) => {
        const link = item.querySelector("a");
        if (link && !link.classList.contains("activeType")) {
          // Determine tier level
          let tier = -1;
          if (item.className.includes("navSubTier0")) tier = 0;
          else if (item.className.includes("navSubTier1")) tier = 1;
          else if (item.className.includes("navSubTier2")) tier = 2;
          else if (item.className.includes("navSubTier3")) tier = 3;

          // Only include items that are at the same tier level or the next tier level
          if (tier === currentTier || tier === currentTier + 1) {
            const itemData = {
              text: link.textContent.trim(),
              href: link.getAttribute("href"),
              tier: tier,
              className: item.className
            };

            items.push(itemData);
            console.log(`Found category: ${itemData.text} (tier ${tier}, ${itemData.className})`);
          }
        }
      });

      console.log(`Returning ${items.length} non-active category items at current/next tier`);
      return items;
    });
  }

  async checkForProducts() {
    return await this.page.evaluate(() => {
      // Check for product containers
      const searchMain = document.querySelector("#SearchMain");
      if (!searchMain) {
        console.log("No #SearchMain found");
        return false;
      }

      const productItems = searchMain.querySelectorAll(".product-item");
      console.log(`Found ${productItems.length} product items`);
      
      // Only consider it a product page if there are actual product items
      // and they have product links
      let actualProducts = 0;
      productItems.forEach(item => {
        const link = item.querySelector("a");
        if (link && link.href && link.href.includes("/product")) {
          actualProducts++;
        }
      });
      
      console.log(`Found ${actualProducts} actual products with product links`);
      return actualProducts > 0;
    });
  }



  async extractBreadcrumbTags() {
    return await this.page.evaluate(() => {
      const breadcrumbUL = document.querySelector("#crumbUL");
      if (!breadcrumbUL) {
        console.log("No #crumbUL found");
        return "";
      }

      const tags = [];
      const breadcrumbItems = breadcrumbUL.querySelectorAll("li");

      console.log(`Found ${breadcrumbItems.length} breadcrumb items`);

      breadcrumbItems.forEach((item, index) => {
        // Try to get text from span first
        let span = item.querySelector("span");
        if (span && span.textContent.trim()) {
          const text = span.textContent.trim();
          if (text && text !== "/" && text !== "&nbsp;/&nbsp;") {
            // Clean the text: remove "/" and trim whitespace
            const cleanText = text.replace(/\//g, "").trim();
            if (cleanText && cleanText.length > 0) {
              // Replace any commas in the tag text with semicolons
              const finalText = cleanText.replace(/,/g, ";");
              tags.push(finalText);
              console.log(`Breadcrumb ${index}: ${finalText} (from span)`);
            }
          }
        } else {
          // If no span, try to get text from the item itself
          const text = item.textContent.trim();
          if (text && text !== "/" && text !== "&nbsp;/&nbsp;") {
            // Clean the text: remove "/" and trim whitespace
            const cleanText = text.replace(/\//g, "").trim();
            if (cleanText && cleanText.length > 0) {
              // Replace any commas in the tag text with semicolons
              const finalText = cleanText.replace(/,/g, ";");
              tags.push(finalText);
              console.log(`Breadcrumb ${index}: ${finalText} (from item)`);
            }
          }
        }
      });

      const filteredTags = tags.filter(tag => tag && tag.length > 0);
      const tagsString = filteredTags.join(", ");
      
      console.log(`Extracted breadcrumb tags: ${tagsString}`);
      return tagsString;
    });
  }

  async scrapeCategoryProducts(categoryUrl, minSavings, startPage, maxPages, breadcrumbTags) {
    try {
      console.log(`🔍 Scraping products for: ${breadcrumbTags}`);
      console.log(`🔍 URL: ${categoryUrl}`);
      console.log(`🔍 This should only be called for leaf categories with actual products`);
      
      // Create a modified version of collectProductUrls that includes tags
      const result = await collectProductUrlsWithTags(
        categoryUrl, 
        minSavings, 
        startPage, 
        maxPages, 
        breadcrumbTags,
        this.runPath
      );

      if (result && result.overall.totalProducts > 0) {
        // Only save the result data for the summary, no individual category files
        const categoryData = {
          category: breadcrumbTags,
          tags: breadcrumbTags,
          url: categoryUrl,
          result: result,
          scrapedAt: new Date().toISOString()
        };
        
        this.results.push(categoryData);
        
        console.log(`✅ Collected ${result.overall.totalProducts} products from ${breadcrumbTags}`);
      } else {
        console.log(`ℹ️ No products found for ${breadcrumbTags}`);
      }

    } catch (error) {
      console.error(`❌ Error scraping products for ${breadcrumbTags}:`, error.message);
    }
  }
}

// Modified version of collectProductUrls that includes tags
async function collectProductUrlsWithTags(categoryUrl, minSavings, startPage, maxPages, tags, runPath) {
  // Import the original function and modify it to include tags
  const { collectProductUrls } = await import("./URLs_collector.js");
  
  // Use the modified function that accepts tags and runPath
  return await collectProductUrls(categoryUrl, minSavings, startPage, maxPages, tags, runPath);
}
