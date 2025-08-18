import { collectProductUrls } from "./URLs_collector.js";
import { URL_TO_SCRAP, SCRAPING_CONFIG } from "./config.js";

const TARGET_URL = URL_TO_SCRAP // Change to 'women' or 'kids' for different categories
const MIN_SAVINGS = SCRAPING_CONFIG.minSavings;

async function main() {
  try {
    console.log("🚀 Starting ShopSimon URL collector");
    const result = await collectProductUrls(
      TARGET_URL, 
      MIN_SAVINGS, 
      SCRAPING_CONFIG.startPage, 
      SCRAPING_CONFIG.maxPages
    );

    console.log("\n📊 Collection Summary:");
    console.log(`- Total Products Found: ${result.overall.totalProducts}`);
    console.log(`- Accepted Products: ${result.overall.acceptedCount}`);
    console.log(`- Rejected Products: ${result.overall.rejectedCount}`);
    console.log(`- Category: ${result.overall.brandType}`);
    console.log(`- Minimum Savings: ${result.overall.minSavings}%`);
    console.log("✅ Collection complete");
    
    if (result.overall.rejectedCount > 0) {
      console.log("\n📋 Rejection Reasons Summary:");
      const rejectionReasons = {};
      result.rejected.products.array1?.forEach(product => {
        const reason = product.reason;
        rejectionReasons[reason] = (rejectionReasons[reason] || 0) + 1;
      });
      
      Object.entries(rejectionReasons).forEach(([reason, count]) => {
        console.log(`  - ${reason}: ${count} products`);
      });
    }
  } catch (error) {
    console.error("❌ Fatal error:", error);
    process.exit(1);
  }
}

main();