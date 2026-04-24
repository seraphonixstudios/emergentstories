import { test, expect } from '@playwright/test';

test.describe('Story Weaver App - Stage 2-4', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('domcontentloaded');
    // Close onboarding tour
    try {
      await page.locator('.tour-actions button:has-text("Finish")').click({ timeout: 3000 });
      await page.waitForTimeout(500);
    } catch {}
    // Close welcome modal
    try {
      await page.locator('button:has-text("Begin")').click({ timeout: 3000 });
      await page.waitForTimeout(500);
    } catch {}
  });

  test('Starter Pairings panel shows 12 cards', async ({ page }) => {
    const pairCards = page.locator('.starter-grid .pair-card');
    await expect(pairCards).toHaveCount(12);
  });

  test('Archetypes list shows in tools panel', async ({ page }) => {
    const archetypeList = page.locator('.archetype-list').first();
    await expect(archetypeList).toBeVisible();
  });

  test('Settings tab exists', async ({ page }) => {
    const settingsTab = page.locator('.sidebar-tab:has-text("⚙")');
    await expect(settingsTab).toBeVisible();
  });

  test('Branding header remains visible', async ({ page }) => {
    const brandImg = page.locator('img[alt="Brand Logo"]');
    await expect(brandImg).toBeVisible();
  });
});
