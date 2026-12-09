import { expect, test } from '@playwright/test';

// Runs against the isolated backend from e2e/start-backend.sh (throwaway password,
// temporary content copies), never the real course files.
const PASSWORD = 'e2e-test-only';

test('log in, edit a topic and see it saved', async ({ page, request }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login$/);

  await page.getByLabel('Password').fill('wrong');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('alert')).toHaveText('Invalid password');

  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Topics' })).toBeVisible();

  await page.getByLabel('Search topics').fill('Mise');
  await page.getByRole('link', { name: 'Edit Mise & tusa' }).click();
  const name = page.getByLabel('Topic name (Irish)');
  await expect(name).toHaveValue('Mise & tusa');
  await name.fill('Mise agus tusa');

  await page.getByRole('tab', { name: 'Preview' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mise agus tusa' })).toBeVisible();

  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Saved "Mise agus tusa" (topic 3).')).toBeVisible();

  // The backend's copy of the content has the change
  const topic = await (await request.get('http://localhost:5002/api/topics/3')).json();
  expect(topic.topic_name).toBe('Mise agus tusa');
});

test('the admin rejects an incomplete topic', async ({ page }) => {
  await page.goto('/admin/login');
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.getByRole('link', { name: 'New topic' }).click();
  await page.getByRole('button', { name: 'Create topic' }).click();
  await expect(page.getByRole('alert')).toContainText('Some fields need attention');
  await expect(page.getByText('Give the topic a name')).toBeVisible();
});
