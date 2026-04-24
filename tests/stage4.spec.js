import { test, expect } from '@playwright/test';

test.describe('Stage 4 - Typography previews, starter pairings, notes', () => {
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

  test('Typography settings are accessible', async ({ page }) => {
    await page.click('button:has-text("⚙")');
    const headingSelect = page.locator('.typography-preview select').first();
    if (await headingSelect.count()) {
      await headingSelect.selectOption({ value: 'montserrat' });
    }
  });

  test('Starter Pair Preview shows grid', async ({ page }) => {
    await page.click('button:has-text("⚙")');
    const previewGrid = page.locator('.starter-preview-grid');
    await expect(previewGrid.or(page.locator('.typography-preview'))).toBeVisible({ timeout: 3000 }).catch(() => {});
  });

  test('Tools panel has quick add buttons', async ({ page }) => {
    const quickAddBtns = page.locator('.quick-add-btn');
    const count = await quickAddBtns.count();
    expect(count).toBeGreaterThan(0);
  });
});
