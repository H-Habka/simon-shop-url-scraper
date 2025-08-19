import { launchBrowser } from "./helpers/browser.js";
import { SCRAPING_CONFIG } from "./config.js";
import fs from "fs";
import path from "path";

export class CategorySimulator {
  constructor(page, domain) {
    this.page = page;
    this.domain = domain;
    this.visitedCategories = new Set();
    this.results = [];
  }

  async simulateNavigation(baseUrl) {
    console.log("🌳 Starting category navigation simulation...");
    
    // Create run-specific folder
    const runDateTime = new Date().toISOString().replace(/[:.]/g, "-").split(".")[0];
    this.runFolder = `simulation_run_${runDateTime}`;
    this.runPath = path.join("URL_scraper_output", this.runFolder);
    
    // Create the run folder
    if (!fs.existsSync("URL_scraper_output")) {
      fs.mkdirSync("URL_scraper_output", { recursive: true });
    }
    if (!fs.existsSync(this.runPath)) {
      fs.mkdirSync(this.runPath, { recursive: true });
    }
    
    console.log(`📁 Created simulation folder: ${this.runFolder}`);
    
    // Navigate to the base URL first
    await this.page.goto(baseUrl, {
      waitUntil: "domcontentloaded",
      timeout: SCRAPING_CONFIG.pageLoadTimeout,
    });

    // Start the recursive navigation
    await this.exploreCategories(baseUrl, true);
    
    return this.results;
  }

  async exploreCategories(currentUrl, isInitialNavigation = false) {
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

      // If no subcategories, this is a leaf category
      if (categoryItems.length === 0) {
        console.log(`🍃 Leaf category reached`);
        console.log(`🍃 URL: ${currentUrl}`);
        
        // Get breadcrumb tags
        const leafTags = await this.extractBreadcrumbTags();
        console.log(`🍃 Leaf tags: ${leafTags}`);
        
        // Check if there are products on this leaf category
        const hasProducts = await this.checkForProducts();
        console.log(`🍃 Has products: ${hasProducts}`);
        
        // Simulate category data (no actual scraping)
        const categoryData = {
          category: leafTags,
          tags: leafTags,
          url: currentUrl,
          hasProducts: hasProducts,
          simulatedAt: new Date().toISOString()
        };
        
        this.results.push(categoryData);
        
        if (hasProducts) {
          console.log(`✅ Would scrape products from: ${leafTags}`);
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
        
        // Navigate to the category page
        console.log(`  🚀 Navigating to: ${item.text}`);
        await this.page.goto(categoryUrl, {
          waitUntil: "domcontentloaded",
          timeout: SCRAPING_CONFIG.pageLoadTimeout,
        });
        
        // Wait for the page to load
        await this.page.waitForTimeout(2000);
        
        // Recursively explore this subcategory (not initial navigation)
        await this.exploreCategories(categoryUrl, false);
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
}

async function main() {
  const browser = await launchBrowser();
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  });

  const page = await context.newPage();
  const domain = "https://shop.simon.com";

  try {
    console.log("🚀 Starting ShopSimon Category Navigation Simulation");
    
    const simulator = new CategorySimulator(page, domain);
    
    const results = await simulator.simulateNavigation(
      "https://shop.simon.com/collections/curated-outlet?ProductType=men&page=1"
    );

    // Save simulation results
    const runFolder = simulator.runFolder;
    const runPath = simulator.runPath;
    
    const filename = `category_simulation_summary.json`;
    const filepath = path.join(runPath, filename);

    const summary = {
      totalCategories: results.length,
      categoriesWithProducts: results.filter(r => r.hasProducts).length,
      emptyCategories: results.filter(r => !r.hasProducts).length,
      categories: results.map(r => ({
        category: r.category,
        url: r.url,
        tags: r.tags,
        hasProducts: r.hasProducts
      })),
      simulatedAt: new Date().toISOString()
    };

    fs.writeFileSync(filepath, JSON.stringify({ summary, results }, null, 2));

    console.log("\n📊 Category Navigation Simulation Summary:");
    console.log(`- Total Categories Explored: ${summary.totalCategories}`);
    console.log(`- Categories with Products: ${summary.categoriesWithProducts}`);
    console.log(`- Empty Categories: ${summary.emptyCategories}`);
    console.log(`- Results saved to: ${runFolder}/${filename}`);
    console.log(`- Simulation folder: ${runFolder}`);

    console.log("\n📋 Categories Explored:");
    results.forEach((result, index) => {
      const status = result.hasProducts ? "✅" : "🍂";
      console.log(`${index + 1}. ${status} ${result.category}`);
      console.log(`   URL: ${result.url}`);
    });

  } catch (error) {
    console.error("❌ Fatal error:", error);
    process.exit(1);
  } finally {
    await context.close();
    await browser.close();
  }
}

main();
