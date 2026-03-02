import { test, expect } from './fixtures';

test.describe('Dashboard - Configurations Tab', () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    // Mock API responses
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

  test('should display configurations tab and show config cards', async ({ authenticatedPage }) => {
    await authenticatedPage.goto('/snapshots');
    
    // Wait for page to load
    await authenticatedPage.waitForLoadState('networkidle');
    
    // Click on Configurations tab
    const configurationsTab = authenticatedPage.getByRole('tab', { name: /configuraciones/i });
    await configurationsTab.click();
    
    // Wait for config card to be visible
    await authenticatedPage.waitForTimeout(500);
    
    // Verify config card is displayed
    await expect(authenticatedPage.getByText('Test Server 1')).toBeVisible({ timeout: 10000 });
    await expect(authenticatedPage.getByText('Test configuration')).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to new config form when clicking "Agregar servidor"', async ({ authenticatedPage }) => {
    await authenticatedPage.goto('/snapshots');
    
    // Wait for page to load
    await authenticatedPage.waitForLoadState('networkidle');
    
    // Click on Configurations tab
    const configurationsTab = authenticatedPage.getByRole('tab', { name: /configuraciones/i });
    await configurationsTab.click();
    
    await authenticatedPage.waitForTimeout(500);
    
    // Click on "Agregar servidor" link
    const addServerLink = authenticatedPage.getByRole('link', { name: /agregar servidor/i });
    await addServerLink.click();
    
    // Verify navigation to new config form
    await expect(authenticatedPage).toHaveURL('/snapshots/configs/new', { timeout: 10000 });
  });
});
