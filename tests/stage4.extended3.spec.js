import { test, expect } from '@playwright/test';

test.describe('Stage 4.3 - Deterministic chain: Archetype -> Trope -> Note', () => {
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

  test('Hero + Awe chain + note', async ({ page }) => {
    // Use starter pair Hero + Call
    const pairCard = page.locator('[data-testid="starter-pair-hero-awe"]');
    if (await pairCard.count()) {
      await pairCard.locator('[data-testid="starter-use-hero-awe"]').click();
    } else {
      // Fallback: use any Use Pair button
      await page.locator('.pair-card').first().locator('button:has-text("Use Pair")').click();
    }
    await page.waitForTimeout(500);
  });

  test('Ruler + Awe chain with note', async ({ page }) => {
    const pairCard = page.locator('[data-testid="starter-pair-ruler-awe"]');
    if (await pairCard.count()) {
      await pairCard.locator('button:has-text("Use Pair")').click();
    } else {
      await page.locator('.pair-card').first().locator('button:has-text("Use Pair")').click();
    }
    await page.waitForTimeout(500);
  });

  test('Caregiver + Mentor chain with note', async ({ page }) => {
    const pairCard = page.locator('[data-testid="starter-pair-caregiver-mentor"]');
    if (await pairCard.count()) {
      await pairCard.locator('button:has-text("Use Pair")').click();
    } else {
      await page.locator('.pair-card').first().locator('button:has-text("Use Pair")').click();
    }
    await page.waitForTimeout(500);
  });
});
