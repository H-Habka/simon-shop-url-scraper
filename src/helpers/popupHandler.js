// This function handles all types of popups for ShopSimon
export async function handleAllPopups(page) {
  try {
    // Handle email signup popup
    try {
      await page.waitForSelector('[data-testid="email-signup-modal"], .modal, .popup', { timeout: 5000 });
      const closeButtons = [
        '[data-testid="email-signup-modal"] button[aria-label="Close"]',
        '.modal .close',
        '.popup .close',
        'button[aria-label="Close"]',
        '.modal button',
        '.popup button'
      ];

      for (const selector of closeButtons) {
        try {
          await page.click(selector);
          console.log(`✅ Closed popup using selector: ${selector}`);
          await page.waitForTimeout(500);
          break;
        } catch (err) {
          continue;
        }
      }
    } catch (error) {
      // Popup not found - continue silently
    }

    // Handle cookie notice
    try {
      await page.waitForSelector('.cookie-notice, .cookie-banner, [data-testid="cookie-banner"]', { timeout: 5000 });
      const cookieCloseSelectors = [
        '.cookie-notice button',
        '.cookie-banner button',
        '[data-testid="cookie-banner"] button',
        'button[data-testid="accept-cookies"]',
        'button[data-testid="decline-cookies"]'
      ];

      for (const selector of cookieCloseSelectors) {
        try {
          await page.click(selector);
          console.log(`✅ Closed cookie notice using selector: ${selector}`);
          await page.waitForTimeout(500);
          break;
        } catch (err) {
          continue;
        }
      }
    } catch (error) {
      // Cookie notice not found - continue silently
    }

    // Handle any overlay or backdrop
    try {
      const overlaySelectors = [
        '.overlay',
        '.backdrop',
        '.modal-backdrop',
        '[data-testid="overlay"]'
      ];

      for (const selector of overlaySelectors) {
        try {
          const overlay = await page.$(selector);
          if (overlay) {
            await overlay.click();
            console.log(`✅ Clicked overlay: ${selector}`);
            await page.waitForTimeout(500);
            break;
          }
        } catch (err) {
          continue;
        }
      }
    } catch (error) {
      // No overlay found - continue silently
    }
  } catch (error) {
    console.log('ℹ️ Error handling popups:', error.message);
  }
}