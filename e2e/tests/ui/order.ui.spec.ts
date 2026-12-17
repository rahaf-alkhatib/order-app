import { test, expect } from '@playwright/test';

// Team: Rahaf Al-Khatib and Ruaa Saati
const STUDENT_ID = '202310324';   // Rahaf Al-Khatib
const STUDENT_ID_2 = '202310135'; // Ruaa Saati
const TEAM_ID = `${STUDENT_ID}-${STUDENT_ID_2}`;

test.describe('Order form', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('user places a valid order and sees PAID', async ({ page }) => {
    await page.getByLabel('Customer ID').fill(TEAM_ID);
    await page.getByLabel('Quantity').fill('2');
    await page.getByLabel('Unit price').fill('30');
    await page.getByRole('button', { name: 'Place order' }).click();

    const message = page.getByText(/Order PAID/);
    await expect(message).toBeVisible();
    await expect(message).toContainText('total 60');
  });

  test('user enters an invalid quantity and sees the error', async ({ page }) => {
    await page.getByLabel('Customer ID').fill(TEAM_ID);
    await page.getByLabel('Quantity').fill('0');
    await page.getByLabel('Unit price').fill('30');
    await page.getByRole('button', { name: 'Place order' }).click();

    const error = page.getByText(/Request rejected/);
    await expect(error).toBeVisible();
    await expect(error).toContainText('Quantity must be positive');
  });
});
