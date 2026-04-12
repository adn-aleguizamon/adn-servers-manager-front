import { test, expect } from '@playwright/test';

test.describe('Database Servers', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/backup-manager/database-servers');
  });

  test('should display servers list', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Servidores de BD' })).toBeVisible();
    await expect(page.getByRole('table')).toBeVisible();
  });

  test('should create new server', async ({ page }) => {
    await page.getByRole('button', { name: 'Nuevo Servidor' }).click();
    
    await page.getByLabel('Nombre').fill('Test Server');
    await page.getByLabel('Host').fill('localhost');
    await page.getByLabel('Puerto').fill('3306');
    await page.getByLabel('Usuario').fill('root');
    await page.getByLabel('Password').fill('password');
    await page.getByLabel('Tipo de BD').selectOption('mariadb');
    
    await page.getByRole('button', { name: 'Guardar' }).click();
    
    await expect(page.getByText('Servidor creado exitosamente')).toBeVisible();
    await expect(page.getByText('Test Server')).toBeVisible();
  });

  test('should edit server', async ({ page }) => {
    await page.getByRole('button', { name: 'Editar' }).first().click();
    
    await page.getByLabel('Nombre').fill('Updated Server');
    await page.getByRole('button', { name: 'Guardar' }).click();
    
    await expect(page.getByText('Servidor actualizado')).toBeVisible();
  });

  test('should delete server', async ({ page }) => {
    await page.getByRole('button', { name: 'Eliminar' }).first().click();
    await page.getByRole('button', { name: 'Confirmar' }).click();
    
    await expect(page.getByText('Servidor eliminado')).toBeVisible();
  });

  test('should test connection', async ({ page }) => {
    await page.getByRole('button', { name: 'Test Conexión' }).first().click();
    
    await expect(page.getByText(/Conexión exitosa|Conexión fallida/)).toBeVisible();
  });
});
