import { test, expect } from '@playwright/test';

test.describe('Database Sync', () => {
  test('should sync databases and show progress', async ({ page }) => {
    await page.goto('/backup-manager/database-servers');
    
    await page.getByRole('button', { name: 'Sincronizar' }).click();
    
    await expect(page.getByText('Sincronización de Bases de Datos')).toBeVisible();
    
    await expect(page.getByRole('progressbar')).toBeVisible();
    
    await expect(page.getByText('Sincronización Completada')).toBeVisible({ timeout: 30000 });
    
    await expect(page.getByText(/Creadas/)).toBeVisible();
    await expect(page.getByText(/Actualizadas/)).toBeVisible();
  });
});
