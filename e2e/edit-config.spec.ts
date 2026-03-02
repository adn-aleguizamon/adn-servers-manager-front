import { test, expect } from './fixtures';

test.describe('Edit Configuration', () => {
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

    // Mock get config by ID
    await authenticatedPage.route('**/api/snapshot-configs/1', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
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
            description: 'Original description',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }),
        });
      }
    });
  });

  test('should edit configuration successfully', async ({ authenticatedPage }) => {
    let configUpdated = false;

    // Mock update config endpoint
    await authenticatedPage.route('**/api/snapshot-configs/1', async (route) => {
      if (route.request().method() === 'PATCH') {
        configUpdated = true;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            id: '1',
            netcupServerId: 12345,
            netcupServerName: 'Test Server 1',
            schedule: '0 3 * * *',
            timezone: 'America/Caracas',
            diskName: 'vda',
            onlineSnapshot: false,
            shutdownBefore: true,
            startupAfter: true,
            retentionDays: 30,
            maxSnapshots: 10,
            isActive: true,
            description: 'Updated description',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }),
        });
      } else if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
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
            description: 'Original description',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }),
        });
      }
    });

    await authenticatedPage.goto('/snapshots/configs/1/edit');

    // Verify form is pre-filled
    await expect(authenticatedPage.locator('textarea[id="description"]')).toHaveValue('Original description');

    // Update description
    await authenticatedPage.fill('textarea[id="description"]', 'Updated description');

    // Submit form
    await authenticatedPage.click('button[type="submit"]');

    // Wait for navigation
    await authenticatedPage.waitForURL('/snapshots?tab=configurations', { timeout: 5000 });

    // Verify config was updated
    expect(configUpdated).toBe(true);
  });
});
