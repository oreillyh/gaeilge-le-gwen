import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
});

test('browse a topic, practise with flashcards and mark it learned', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Topicí · Gaeilge le Gwen');
  await page.getByRole('link', { name: /^Tosaigh ?: Tá \/ Níl \/ An bhfuil\?$/ }).click();

  await expect(page).toHaveURL(/\/topici\/5$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Tá / Níl / An bhfuil?' }),
  ).toBeVisible();

  const card = page.getByRole('region', { name: 'Phrase flashcards' });
  await expect(card.getByText('I am well.')).toHaveCount(0);
  await card.getByRole('button', { name: 'Show English' }).click();
  await expect(card.getByText('I am well.')).toBeVisible();
  await card.getByRole('button', { name: 'Next phrase →' }).click();
  await expect(card.getByText('Phrase 2 of 5')).toBeVisible();

  await page.getByRole('button', { name: 'Mark as learned' }).click();
  await expect(page.getByRole('button', { name: 'Learned' })).toBeVisible();

  // Progress survives a reload and shows on the topic list
  await page.reload();
  await expect(page.getByRole('button', { name: 'Learned' })).toBeVisible();
  await page.goto('/topici');
  await expect(page.getByRole('main').getByText('1 of 20 topics learned')).toBeVisible();
  await expect(
    page.getByRole('link', { name: /^Athbhreithniú ?: Tá \/ Níl \/ An bhfuil\?$/ }),
  ).toBeVisible();
});

test('sections have their own addresses and the back button moves between them', async ({
  page,
}) => {
  await page.goto('/topici/5');
  await page.getByRole('tab', { name: 'Vocabulary' }).click();
  await expect(page).toHaveURL(/\/topici\/5\/focloir$/);
  await page.getByRole('tab', { name: 'Grammar' }).click();
  await expect(page).toHaveURL(/\/topici\/5\/gramadach$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/topici\/5\/focloir$/);
  await expect(page.getByRole('tab', { name: 'Vocabulary' })).toHaveAttribute(
    'aria-selected',
    'true',
  );

  // A deep link opens straight on that section
  await page.goto('/topici/5/cleachtadh');
  await expect(page.getByRole('tab', { name: 'Practice' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});

test('unknown addresses show the not-found page', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Níor aimsíodh an leathanach' }),
  ).toBeVisible();
});

test('the layout fits the screen with the right navigation', async ({ page }, testInfo) => {
  for (const path of ['/topici', '/topici/5', '/aiseanna']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `${path} scrolls sideways`).toBeLessThanOrEqual(0);
  }
  const navs = page.getByRole('navigation', { name: 'Main' });
  if (testInfo.project.name === 'phone') {
    // Only the bottom tab bar is shown on a phone
    await expect(navs).toHaveCount(1);
    const box = await navs.boundingBox();
    const viewport = page.viewportSize();
    expect(box && viewport && box.y + box.height).toBeCloseTo(viewport?.height ?? 0, 0);
  } else {
    await expect(navs).toHaveCount(1);
    const box = await navs.boundingBox();
    expect(box?.y).toBeLessThan(100);
  }
});
