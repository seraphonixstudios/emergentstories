import { test, expect } from '@playwright/test';
import { STARTER_PAIRS } from '../src/pairs.js';

test.describe('Stage 4.1 - Data-driven Starter Pairs', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('domcontentloaded');
    try {
      await page.locator('.tour-actions button:has-text("Finish")').click({ timeout: 3000 });
      await page.waitForTimeout(500);
    } catch {}
    try {
      await page.locator('button:has-text("Begin")').click({ timeout: 3000 });
      await page.waitForTimeout(500);
    } catch {}
  });

  test('All 12 starter pair cards are visible', async ({ page }) => {
    const pairCards = page.locator('.starter-grid .pair-card');
    await expect(pairCards).toHaveCount(12);
  });

  test('Each pair has Use Pair button', async ({ page }) => {
    const useButtons = page.locator('.starter-grid .pair-card button:has-text("Use Pair")');
    await expect(useButtons).toHaveCount(12);
  });
});
