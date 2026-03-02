import { test, expect } from './fixtures';

test.describe('Create Configuration', () => {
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

    // Mock servers list
    await authenticatedPage.route('**/api/netcup/servers', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 12345, name: 'Test Server 1', status: 'running' },
          { id: 67890, name: 'Test Server 2', status: 'stopped' },
        ]),
      });
    });
  });

  test('should create a new configuration successfully', async ({ authenticatedPage }) => {
    let configCreated = false;

    // Mock create config endpoint
    await authenticatedPage.route('**/api/snapshot-configs', async (route) => {
      if (route.request().method() === 'POST') {
        configCreated = true;
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            id: '2',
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
            description: 'New test configuration',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        });
      }
    });

    await authenticatedPage.goto('/snapshots/configs/new');
    
    // Wait for form to load
    await authenticatedPage.waitForLoadState('networkidle');
    await authenticatedPage.waitForTimeout(1000);

    // Select server from combobox
    const serverCombobox = authenticatedPage.locator('button').filter({ hasText: /selecciona/i }).first();
    await serverCombobox.click();
    
    await authenticatedPage.waitForTimeout(300);
    
    // Click on the server option
    await authenticatedPage.getByText('Test Server 1').click();

    // Fill retention fields
    await authenticatedPage.locator('#retentionDays').fill('30');
    await authenticatedPage.locator('#maxSnapshots').fill('10');

    // Fill description
    await authenticatedPage.locator('#description').fill('New test configuration');

    // Submit form
    await authenticatedPage.getByRole('button', { name: /guardar|crear/i }).click();

    // Wait for navigation
    await authenticatedPage.waitForURL(/\/snapshots/, { timeout: 10000 });

    // Verify config was created
    expect(configCreated).toBe(true);
  });
});
