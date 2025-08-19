import fs from "fs";
import path from "path";

/**
 * Combines all products from category files in a run folder into a unified products file
 * Each array contains 1000 products
 */
async function combineProducts(runFolderName) {
  try {
    console.log("🔄 Starting product combination process...");
    
    const runPath = path.join("URL_scraper_output", runFolderName);
    
    // Check if run folder exists
    if (!fs.existsSync(runPath)) {
      console.error(`❌ Run folder not found: ${runPath}`);
      return;
    }
    
    console.log(`📁 Processing run folder: ${runFolderName}`);
    
    // Get all product files (files starting with "scrapper_progress_")
    const files = fs.readdirSync(runPath);
    const productFiles = files.filter(file => file.startsWith("scrapper_progress_") && file.endsWith(".json"));
    
    console.log(`📋 Found ${productFiles.length} product files`);
    
    // Collect all products
    const allProducts = [];
    let totalCategories = 0;
    let totalProducts = 0;
    let totalAccepted = 0;
    let totalRejected = 0;
    
    for (const file of productFiles) {
      try {
        const filePath = path.join(runPath, file);
        const productData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        totalCategories++;
        
        // Extract products from the product file
        if (productData.accepted && productData.accepted.urls) {
          const fileProducts = [];
          
          // Collect all products from all arrays in the file
          Object.values(productData.accepted.urls).forEach(array => {
            if (Array.isArray(array)) {
              fileProducts.push(...array);
            }
          });
          
          // Add file info to each product
          const productsWithFileInfo = fileProducts.map(product => ({
            ...product,
            sourceFile: file,
            scrapedAt: productData.accepted.summary.collectedAt
          }));
          
          allProducts.push(...productsWithFileInfo);
          totalProducts += fileProducts.length;
          totalAccepted += fileProducts.length;
          
          console.log(`  📦 ${file}: ${fileProducts.length} products`);
        }
        
        // Also collect rejected products if they exist
        if (productData.overall) {
          totalRejected += productData.overall.rejectedCount || 0;
        }
        
      } catch (error) {
        console.error(`❌ Error processing file ${file}:`, error.message);
      }
    }
    
    console.log(`\n📊 Product Collection Summary:`);
    console.log(`- Total Categories: ${totalCategories}`);
    console.log(`- Total Products: ${totalProducts}`);
    console.log(`- Total Accepted: ${totalAccepted}`);
    console.log(`- Total Rejected: ${totalRejected}`);
    
    if (allProducts.length === 0) {
      console.log("⚠️ No products found to combine");
      return;
    }
    
    // Chunk products into arrays of 1000
    const chunkSize = 1000;
    const chunkedProducts = {};
    
    for (let i = 0; i < allProducts.length; i += chunkSize) {
      const chunkNumber = Math.floor(i / chunkSize) + 1;
      chunkedProducts[`array${chunkNumber}`] = allProducts.slice(i, i + chunkSize);
    }
    
    // Create combined products file
    const combinedData = {
      summary: {
        totalCategories: totalCategories,
        totalProducts: totalProducts,
        totalAccepted: totalAccepted,
        totalRejected: totalRejected,
        totalArrays: Object.keys(chunkedProducts).length,
        productsPerArray: chunkSize,
        runFolder: runFolderName,
        combinedAt: new Date().toISOString()
      },
      products: chunkedProducts
    };
    
    const combinedFilename = `combined_products_${runFolderName}.json`;
    const combinedFilepath = path.join(runPath, combinedFilename);
    
    fs.writeFileSync(combinedFilepath, JSON.stringify(combinedData, null, 2));
    
    console.log(`\n✅ Successfully combined products!`);
    console.log(`- Combined file: ${runFolderName}/${combinedFilename}`);
    console.log(`- Total arrays: ${Object.keys(chunkedProducts).length}`);
    console.log(`- Products per array: ${chunkSize}`);
    console.log(`- Total products combined: ${allProducts.length}`);
    
  } catch (error) {
    console.error("❌ Error combining products:", error.message);
  }
}

// Get run folder name from command line argument
const runFolderName = process.argv[2];

if (!runFolderName) {
  console.log("Usage: node src/combineProducts.js <run_folder_name>");
  console.log("Example: node src/combineProducts.js category_run_2025-08-19T03-37-00");
  process.exit(1);
}

combineProducts(runFolderName);
