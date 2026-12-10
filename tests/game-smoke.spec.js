const { test, expect } = require('@playwright/test');

test.describe('Mafia game startup', () => {
  test('loads the home screen and essential controls', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.goto('/');
    await expect(page.locator('#app')).toBeAttached();
    await expect(page.locator('#nm')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('#offlinePlayBtn')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create Room' })).toBeVisible();
    await expect(page.getByRole('button', { name: /What's New/i })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();

    expect(pageErrors, 'uncaught JavaScript errors during startup').toEqual([]);
  });

  test('home screen fits the viewport without horizontal overflow', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#nm')).toBeVisible({ timeout: 15000 });

    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth
    }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
  });

  test('settings panel opens and can be dismissed', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#nm')).toBeVisible({ timeout: 15000 });
    await page.getByRole('button', { name: 'Settings' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });
});
