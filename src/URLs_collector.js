import fs from "fs";
import path from "path";
import { launchBrowser } from "./helpers/browser.js";
import { handleAllPopups } from "./helpers/popupHandler.js";
import { BRAND_BLACKLIST, SCRAPING_CONFIG } from "./config.js";

export async function collectProductUrls(
  categoryUrl,
  minSavings = SCRAPING_CONFIG.minSavings,
  startPage = SCRAPING_CONFIG.startPage,
  maxPages = SCRAPING_CONFIG.maxPages,
  tags = "",
  runPath = null
) {
  const browser = await launchBrowser();
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  });

  const page = await context.newPage();
  const domain = "https://shop.simon.com";
  let allProducts = [];
  let pageNumber = startPage;
  let currentUrl = incrementPageInUrl(categoryUrl, startPage);

  // Create static filename with launch date-time and start page
  const launchDateTime = new Date()
    .toISOString()
    .replace(/[:.]/g, "-")
    .split(".")[0]; // YYYY-MM-DDTHH-MM-SS format
  const filename = `scrapper_progress_${launchDateTime}_start${startPage}.json`;
  
  // If runPath is provided, save only in the run folder, otherwise save in main output
  const filepath = runPath ? path.join(runPath, filename) : path.join("URL_scraper_output", filename);

  // Create output directory if it doesn't exist (only if not using runPath)
  if (!runPath && !fs.existsSync("URL_scraper_output")) {
    fs.mkdirSync("URL_scraper_output", { recursive: true });
  }

  try {
    console.log(
      `🚀 Starting scraper from page ${startPage} with max ${maxPages} pages`
    );

    while (true) {
      console.log(`➡️ Scraping page ${pageNumber}`);

      await page.goto(currentUrl, {
        waitUntil: "domcontentloaded",
        timeout: SCRAPING_CONFIG.pageLoadTimeout,
      });

      await waitForProductList(page);

      const pageProducts = await extractProductUrls(page, domain, minSavings, tags);
      console.log(
        `  + Found ${pageProducts.length} products on page ${pageNumber}`
      );
      console.log(
        `  + Accepted: ${
          pageProducts.filter((p) => p.status === "accepted").length
        }`
      );
      console.log(
        `  + Rejected: ${
          pageProducts.filter((p) => p.status === "rejected").length
        }`
      );
      allProducts.push(...pageProducts);

      await handleAllPopups(page);

      // Save progress after each page
      await saveProgress(
        allProducts,
        categoryUrl,
        minSavings,
        pageNumber,
        filepath,
        startPage,
        tags,
        runPath
      );

      // Check if we've reached the maximum pages limit (prioritize this over no products)
      if (maxPages > 0 && pageNumber >= startPage + maxPages - 1) {
        console.log(
          `  + Reached maximum pages limit (${maxPages} pages), stopping at page ${pageNumber}`
        );
        break;
      }

      // Check if there are products on this page
      if (pageProducts.length === 0) {
        console.log(`  + No products found on page ${pageNumber}, stopping`);
        break;
      }

      // Increment page number and construct next URL
      pageNumber++;
      const nextUrl = incrementPageInUrl(categoryUrl, pageNumber);

      if (!nextUrl) {
        console.log("  + Could not construct next page URL, stopping");
        break;
      }

      currentUrl = nextUrl;
      console.log(`  + Next page URL: ${currentUrl}`);

      // Wait a bit before next page
      await page.waitForTimeout(2000);
    }

    // Remove duplicates based on URL
    const uniqueProducts = [];
    const seenUrls = new Set();

    for (const product of allProducts) {
      if (!seenUrls.has(product.url)) {
        seenUrls.add(product.url);
        uniqueProducts.push(product);
      }
    }

    console.log(
      `  📝 Final page number: ${pageNumber}, Start page: ${startPage}`
    );

    const output = formatOutput({
      products: uniqueProducts,
      categoryUrl,
      minSavings,
      currentPage: pageNumber, // Use the actual last page number
      startPage,
      tags,
      arraySize: 300,
    });

    // Save final results with static filename
    fs.writeFileSync(filepath, JSON.stringify(output, null, 2));

    const acceptedCount = uniqueProducts.filter(
      (p) => p.status === "accepted"
    ).length;
    const rejectedCount = uniqueProducts.filter(
      (p) => p.status === "rejected"
    ).length;

    console.log(
      `✅ Saved ${uniqueProducts.length} total products to ${filename}`
    );
    console.log(
      `📊 Summary: ${acceptedCount} accepted, ${rejectedCount} rejected`
    );

    return output;
  } catch (error) {
    console.error("❌ Error during scraping:", error);
    throw error;
  } finally {
    await context.close();
    await browser.close();
  }
}

function incrementPageInUrl(url, pageNumber) {
  try {
    const urlObj = new URL(url);

    // Check if page parameter already exists
    if (urlObj.searchParams.has("page")) {
      // Update existing page parameter
      urlObj.searchParams.set("page", pageNumber.toString());
    } else {
      // Add page parameter
      urlObj.searchParams.append("page", pageNumber.toString());
    }

    return urlObj.toString();
  } catch (error) {
    console.log("  + Error constructing next page URL:", error.message);
    return null;
  }
}

async function waitForProductList(page) {
  try {
    // Wait for the main search container to load
    await page.waitForSelector("#SearchMain", { timeout: 10000 });

    // Scroll to the bottom in steps to load all products
    for (let i = 1; i <= 15; i++) {
      await page.evaluate((progress) => {
        window.scrollTo({
          top: document.body.scrollHeight * (progress / 15),
          behavior: "smooth",
        });
      }, i);

      await page.waitForTimeout(SCRAPING_CONFIG.scrollDelay);
    }

    // Wait for products to finish loading
    await page.waitForFunction(
      (minProductsPerPage) => {
        const products = document.querySelectorAll("#SearchMain .product-item");
        const count = products.length;

        // Wait for minimum number of products or timeout
        if (count >= minProductsPerPage) {
          return true;
        }

        // If we don't have enough products, wait a bit longer
        if (!window._noProductsTime) {
          window._noProductsTime = Date.now();
        }
        return Date.now() - window._noProductsTime > 3000;
      },
      SCRAPING_CONFIG.minProductsPerPage,
      { timeout: SCRAPING_CONFIG.productLoadTimeout }
    );
  } catch (error) {
    console.error("Timed out waiting for product list to load");
    throw error;
  }
}

async function extractProductUrls(page, domain, minSavings, tags = "") {
  return await page.evaluate(
    ({ domain, minSavings, BRAND_BLACKLIST, tags }) => {
      const products = Array.from(
        document.querySelectorAll("#SearchMain .product-item")
      );

      return products.map((product) => {
        // Extract basic product info
        const link = product.querySelector("a");
        const href = link ? link.getAttribute("href") : null;
        const url = href ? `${domain}${href}` : null;

        if (!url) {
          return {
            url: null,
            status: "rejected",
            reason: "No product URL found",
            brand: null,
            savings: null,
            price: null,
          };
        }

        // Extract brand name
        const brandElement = product.querySelector(".brandName");
        const brandName = brandElement ? brandElement.textContent.trim() : null;

        // Extract price information
        const priceContainer = product.querySelector(".grid-product__price");
        let currentPrice = null;
        let originalPrice = null;
        let savingsPercentage = null;

        if (priceContainer) {
          const currentPriceEl = priceContainer.querySelector("b");
          const originalPriceEl = priceContainer.querySelector(
            ".grid-product__price--original"
          );
          const savingsElement = priceContainer.querySelector(
            ".grid-product__price--savings"
          );

          currentPrice = currentPriceEl
            ? currentPriceEl.textContent.trim()
            : null;
          originalPrice = originalPriceEl
            ? originalPriceEl.textContent.trim()
            : null;

          if (savingsElement) {
            const savingsMatch = savingsElement.textContent
              .trim()
              .match(/(\d+)%/);
            savingsPercentage = savingsMatch ? parseInt(savingsMatch[1]) : null;
          }
        }

        // Check rejection criteria
        const rejectionReasons = [];

        // Check brand blacklist
        if (brandName && BRAND_BLACKLIST.includes(brandName)) {
          rejectionReasons.push(`Brand "${brandName}" is blacklisted`);
        }

        // Check savings percentage
        if (savingsPercentage === null) {
          rejectionReasons.push("No savings information available");
        } else if (savingsPercentage < minSavings) {
          rejectionReasons.push(
            `Savings ${savingsPercentage}% is below minimum ${minSavings}%`
          );
        }

        // Determine status
        const status = rejectionReasons.length > 0 ? "rejected" : "accepted";
        const reason =
          rejectionReasons.length > 0
            ? rejectionReasons.join("; ")
            : "Meets all criteria";

                  return {
            url,
            status,
            reason,
            brand: brandName,
            savings: savingsPercentage,
            currentPrice,
            originalPrice,
            tags: tags,
          };
      });
    },
    { domain, minSavings, BRAND_BLACKLIST, tags }
  );
}

async function saveProgress(
  allProducts,
  categoryUrl,
  minSavings,
  currentPage,
  filepath,
  startPage,
  tags = "",
  runPath = null
) {
  try {
    // Remove duplicates based on URL
    const uniqueProducts = [];
    const seenUrls = new Set();

    for (const product of allProducts) {
      if (!seenUrls.has(product.url)) {
        seenUrls.add(product.url);
        uniqueProducts.push(product);
      }
    }

    // Calculate accepted products count
    const acceptedProducts = uniqueProducts.filter((p) => p.status === "accepted");

    const output = formatOutput({
      products: uniqueProducts,
      categoryUrl,
      minSavings,
      currentPage,
      startPage,
      tags,
      arraySize: 300,
    });

    fs.writeFileSync(filepath, JSON.stringify(output, null, 2));
    console.log(
      `  💾 Progress saved: ${acceptedProducts.length} accepted products from page ${startPage} to ${currentPage}`
    );
  } catch (error) {
    console.log("  ⚠️ Error saving progress:", error.message);
  }
}

function formatOutput({
  products,
  categoryUrl,
  minSavings,
  currentPage,
  startPage,
  tags = "",
  arraySize = 10,
}) {
  const acceptedProducts = products.filter((p) => p.status === "accepted");
  const rejectedProducts = products.filter((p) => p.status === "rejected");

  // Chunk accepted products
  const acceptedChunked = {};
  for (let i = 0; i < acceptedProducts.length; i += arraySize) {
    acceptedChunked[`array${Math.floor(i / arraySize) + 1}`] =
      acceptedProducts.slice(i, i + arraySize);
  }

  // Chunk rejected products
  // const rejectedChunked = {};
  // for (let i = 0; i < rejectedProducts.length; i += arraySize) {
  //   rejectedChunked[`array${Math.floor(i / arraySize) + 1}`] =
  //     rejectedProducts.slice(i, i + arraySize);
  // }

  const brandType = new URL(categoryUrl).pathname
    .replace(/\//g, "")
    .replace(/-/g, " ");

  return {
    accepted: {
      urls: acceptedChunked,
              summary: {
          totalProducts: acceptedProducts.length,
          brandType,
          minSavings,
          pageRange: `Page ${startPage} to ${currentPage}`,
          tags: tags,
          collectedAt: new Date().toISOString(),
        },
    },
    // rejected: {
    //   products: rejectedChunked,
    //   summary: {
    //     totalProducts: rejectedProducts.length,
    //     brandType,
    //     minSavings,
    //     pageRange: `Page ${startPage} to ${currentPage}`,
    //     collectedAt: new Date().toISOString(),
    //   },
    // },
    overall: {
      totalProducts: products.length,
      acceptedCount: acceptedProducts.length,
      rejectedCount: rejectedProducts.length,
      brandType,
      minSavings,
      pageRange: `Page ${startPage} to ${currentPage}`,
      tags: tags,
      collectedAt: new Date().toISOString(),
    },
  };
}
