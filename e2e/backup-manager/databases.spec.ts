import { test, expect } from '@playwright/test';

test.describe('Databases', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/backup-manager/databases');
  });

  test('should display databases list', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Bases de Datos' })).toBeVisible();
    await expect(page.getByRole('table')).toBeVisible();
  });

  test('should filter databases', async ({ page }) => {
    await page.getByPlaceholder('Buscar...').fill('test');
    await page.waitForTimeout(500);
  });

  test('should view database details', async ({ page }) => {
    await page.getByRole('button', { name: 'Ver' }).first().click();
    await expect(page.getByText(/Detalles de la Base de Datos/)).toBeVisible();
  });

  test('should update database status', async ({ page }) => {
    await page.getByRole('button', { name: 'Actualizar Estado' }).first().click();
    await expect(page.getByText(/Estado actualizado/)).toBeVisible();
  });
});
