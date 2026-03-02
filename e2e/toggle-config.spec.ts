import { test, expect } from './fixtures';

test.describe('Toggle Configuration (Pause/Resume)', () => {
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

  test('should pause and resume configuration', async ({ authenticatedPage }) => {
    let isActive = true;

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
            isActive: isActive,
            description: 'Test configuration',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ]),
      });
    });

    // Mock toggle endpoint
    await authenticatedPage.route('**/api/snapshot-configs/1/toggle', async (route) => {
      isActive = !isActive;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: '1',
          isActive: isActive,
          message: isActive ? 'Automatización reanudada para Test Server 1' : 'Automatización pausada para Test Server 1',
        }),
      });
    });

    await authenticatedPage.goto('/snapshots');
    await authenticatedPage.waitForLoadState('networkidle');
    
    // Click on Configurations tab
    const configurationsTab = authenticatedPage.getByRole('tab', { name: /configuraciones/i });
    await configurationsTab.click();
    
    await authenticatedPage.waitForTimeout(500);

    // Verify initial state is Active
    await expect(authenticatedPage.getByText('Activo').first()).toBeVisible({ timeout: 10000 });

    // Click pause button (three dots menu)
    const menuButton = authenticatedPage.locator('button[aria-haspopup="menu"]').first();
    await menuButton.click();
    
    await authenticatedPage.waitForTimeout(300);
    
    await authenticatedPage.getByRole('menuitem', { name: /pausar/i }).click();

    // Wait for toast and state update
    await authenticatedPage.waitForTimeout(1500);

    // Verify state changed to Paused
    await expect(authenticatedPage.getByText('Pausado').first()).toBeVisible({ timeout: 10000 });

    // Click resume
    await menuButton.click();
    await authenticatedPage.waitForTimeout(300);
    
    await authenticatedPage.getByRole('menuitem', { name: /reanudar/i }).click();

    // Wait for state update
    await authenticatedPage.waitForTimeout(1500);

    // Verify state changed back to Active
    await expect(authenticatedPage.getByText('Activo').first()).toBeVisible({ timeout: 10000 });
  });
});
