import { launchBrowser } from "./helpers/browser.js";
import { CategoryNavigator } from "./categoryNavigator.js";
import { URL_TO_SCRAP, SCRAPING_CONFIG } from "./config.js";
import fs from "fs";
import path from "path";

async function main() {
  const browser = await launchBrowser();
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  });

  const page = await context.newPage();
  const domain = "https://shop.simon.com";

  try {
    console.log("🚀 Starting ShopSimon Category Navigator");
    
    const navigator = new CategoryNavigator(page, domain);
    
    const results = await navigator.navigateAndScrape(
      URL_TO_SCRAP,
      SCRAPING_CONFIG.minSavings,
      SCRAPING_CONFIG.startPage,
      SCRAPING_CONFIG.maxPages
    );

    // Get the run folder from the navigator
    const runFolder = navigator.runFolder;
    const runPath = navigator.runPath;
    
    const filename = `category_scraper_summary.json`;
    const filepath = path.join(runPath, filename);

    const summary = {
      totalCategories: results.length,
      totalProducts: results.reduce((sum, r) => sum + r.result.overall.totalProducts, 0),
      totalAccepted: results.reduce((sum, r) => sum + r.result.overall.acceptedCount, 0),
      totalRejected: results.reduce((sum, r) => sum + r.result.overall.rejectedCount, 0),
      categories: results.map(r => ({
        category: r.category,
        url: r.url,
        tags: r.tags,
        products: r.result.overall.totalProducts,
        accepted: r.result.overall.acceptedCount,
        rejected: r.result.overall.rejectedCount
      })),
      collectedAt: new Date().toISOString()
    };

    fs.writeFileSync(filepath, JSON.stringify({ summary, results }, null, 2));

    console.log("\n📊 Category Navigation Summary:");
    console.log(`- Total Categories Explored: ${summary.totalCategories}`);
    console.log(`- Total Products Found: ${summary.totalProducts}`);
    console.log(`- Total Accepted: ${summary.totalAccepted}`);
    console.log(`- Total Rejected: ${summary.totalRejected}`);
    console.log(`- Results saved to: ${runFolder}/${filename}`);
    console.log(`- Run folder: ${runFolder}`);

    console.log("\n📋 Categories Explored:");
    results.forEach((result, index) => {
      console.log(`${index + 1}. ${result.category}`);
      console.log(`   Products: ${result.result.overall.totalProducts} (${result.result.overall.acceptedCount} accepted)`);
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
