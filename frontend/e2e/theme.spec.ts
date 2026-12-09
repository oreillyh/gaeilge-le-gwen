import { expect, test } from '@playwright/test';

test.describe('dark mode', () => {
  test.use({ colorScheme: 'dark' });

  test('a device in dark mode gets the dark theme from the first paint', async ({ page }) => {
    // Record the theme as soon as the document exists, before the app's JavaScript runs
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        (window as unknown as { darkAtFirstPaint: boolean }).darkAtFirstPaint =
          document.documentElement.classList.contains('dark');
      });
    });
    await page.goto('/topici');
    expect(
      await page.evaluate(
        () => (window as unknown as { darkAtFirstPaint: boolean }).darkAtFirstPaint,
      ),
    ).toBe(true);
    const background = await page.evaluate(
      () => getComputedStyle(document.documentElement).backgroundColor,
    );
    expect(background).toBe('rgb(13, 21, 36)');
  });

  test('the choice is remembered across visits', async ({ page }) => {
    await page.goto('/topici');
    const toggle = page.getByRole('banner').getByRole('button', { name: 'Dark mode' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await page.reload();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });
});
