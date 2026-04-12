import { test, expect } from '@playwright/test';

test.describe('Alerts', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/backup-manager/alerts');
  });

  test('should display alerts list', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Alertas' })).toBeVisible();
  });

  test('should filter alerts', async ({ page }) => {
    await page.getByLabel('Estado').selectOption('active');
    await expect(page.getByText(/Activas/)).toBeVisible();
  });

  test('should acknowledge alert', async ({ page }) => {
    await page.getByRole('button', { name: 'Marcar Vista' }).first().click();
    await expect(page.getByText('Alerta marcada como vista')).toBeVisible();
  });

  test('should resolve alert', async ({ page }) => {
    await page.getByRole('button', { name: 'Resolver' }).first().click();
    await expect(page.getByText('Alerta resuelta')).toBeVisible();
  });
});
