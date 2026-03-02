import { test, expect } from './fixtures';

test.describe('Delete Configuration', () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    // Mock auth endpoints
    await authenticatedPage.route('**/api/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: '1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'admin',
        }),
      });
    });

    await authenticatedPage.route('**/api/netcup/auth/status', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          authenticated: true,
          expiresAt: new Date(Date.now() + 86400000).toISOString(),
        }),
      });
    });

    await authenticatedPage.route('**/api/snapshot-executions/active', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await authenticatedPage.route('**/api/snapshot-executions**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: [],
          meta: { total: 0, page: 1, limit: 20, totalPages: 0 },
        }),
      });
    });
  });

  test('should cancel delete when clicking "Cancelar"', async ({ authenticatedPage }) => {
    let configDeleted = false;

    // Mock configs list
    await authenticatedPage.route('**/api/snapshot-configs', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: '1',
            netcupServerId: 12345,
            netcupServerName: 'Test Server 1',
            schedule: '0 2 * * *',
            timezone: 'America/Caracas',
            diskName: 'vda',
            onlineSnapshot: false,
            shutdownBefore: true,
            startupAfter: true,
            retentionDays: 30,
            maxSnapshots: 10,
            isActive: true,
            description: 'Test configuration',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ]),
      });
    });

    // Mock delete endpoint
    await authenticatedPage.route('**/api/snapshot-configs/1', async (route) => {
      if (route.request().method() === 'DELETE') {
        configDeleted = true;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true }),
        });
      }
    });

    await authenticatedPage.goto('/snapshots');
    await authenticatedPage.waitForLoadState('networkidle');
    
    // Click on Configurations tab
    const configurationsTab = authenticatedPage.getByRole('tab', { name: /configuraciones/i });
    await configurationsTab.click();
    
    await authenticatedPage.waitForTimeout(500);

    // Open menu and click delete
    const menuButton = authenticatedPage.locator('button[aria-haspopup="menu"]').first();
    await menuButton.click();
    
    await authenticatedPage.waitForTimeout(300);
    
    await authenticatedPage.getByRole('menuitem', { name: /eliminar/i }).click();

    // Verify dialog appears
    await expect(authenticatedPage.getByRole('alertdialog')).toBeVisible({ timeout: 5000 });

    // Click cancel
    await authenticatedPage.getByRole('button', { name: /cancelar/i }).click();

    // Verify dialog closed and config still exists
    await expect(authenticatedPage.getByRole('alertdialog')).not.toBeVisible();
    await expect(authenticatedPage.getByText('Test Server 1')).toBeVisible();
    expect(configDeleted).toBe(false);
  });

  test('should delete configuration when confirming', async ({ authenticatedPage }) => {
    let configDeleted = false;
    let configsAfterDelete: Array<Record<string, unknown>> = [];

    // Mock configs list
    await authenticatedPage.route('**/api/snapshot-configs', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(configsAfterDelete.length > 0 ? configsAfterDelete : [
          {
            id: '1',
            netcupServerId: 12345,
            netcupServerName: 'Test Server 1',
            schedule: '0 2 * * *',
            timezone: 'America/Caracas',
            diskName: 'vda',
            onlineSnapshot: false,
            shutdownBefore: true,
            startupAfter: true,
            retentionDays: 30,
            maxSnapshots: 10,
            isActive: true,
            description: 'Test configuration',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ]),
      });
    });

    // Mock delete endpoint
    await authenticatedPage.route('**/api/snapshot-configs/1', async (route) => {
      if (route.request().method() === 'DELETE') {
        configDeleted = true;
        configsAfterDelete = [];
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true }),
        });
      }
    });

    await authenticatedPage.goto('/snapshots');
    await authenticatedPage.waitForLoadState('networkidle');
    
    // Click on Configurations tab
    const configurationsTab = authenticatedPage.getByRole('tab', { name: /configuraciones/i });
    await configurationsTab.click();
    
    await authenticatedPage.waitForTimeout(500);

    // Verify config exists
    await expect(authenticatedPage.getByText('Test Server 1')).toBeVisible({ timeout: 10000 });

    // Open menu and click delete
    const menuButton = authenticatedPage.locator('button[aria-haspopup="menu"]').first();
    await menuButton.click();
    
    await authenticatedPage.waitForTimeout(300);
    
    await authenticatedPage.getByRole('menuitem', { name: /eliminar/i }).click();

    // Verify dialog appears
    await expect(authenticatedPage.getByRole('alertdialog')).toBeVisible({ timeout: 5000 });

    // Confirm delete
    await authenticatedPage.getByRole('button', { name: /eliminar/i }).last().click();

    // Wait for deletion
    await authenticatedPage.waitForTimeout(1500);

    // Verify config was deleted
    expect(configDeleted).toBe(true);
  });
});
