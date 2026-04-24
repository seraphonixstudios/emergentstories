import { test, expect } from '@playwright/test';

test.describe('Stage 5.4 Cross-browser Starter Pairs', () => {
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

  test('All starter pair cards render correctly', async ({ page }) => {
    const pairCards = page.locator('.starter-grid .pair-card');
    await expect(pairCards).toHaveCount(12);
  });

  test('Pair cards have Use Pair buttons', async ({ page }) => {
    const useButtons = page.locator('.pair-card button:has-text("Use Pair")');
    const count = await useButtons.count();
    expect(count).toBe(12);
  });
});
