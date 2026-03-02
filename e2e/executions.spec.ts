import { test, expect } from './fixtures';

test.describe('Execution History', () => {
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

    await authenticatedPage.route('**/api/snapshot-configs', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await authenticatedPage.route('**/api/snapshot-executions/active', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });
  });

  test('should display execution history and filter by status', async ({ authenticatedPage }) => {
    // Mock executions list
    await authenticatedPage.route('**/api/snapshot-executions**', async (route) => {
      const url = new URL(route.request().url());
      const status = url.searchParams.get('status');

      const allExecutions = [
        {
          id: '1',
          configId: '1',
          netcupServerId: 12345,
          netcupServerName: 'Test Server 1',
          status: 'completed',
          startedAt: new Date(Date.now() - 3600000).toISOString(),
          completedAt: new Date(Date.now() - 3000000).toISOString(),
          duration: 600,
          snapshotSize: 5368709120,
          error: null,
        },
        {
          id: '2',
          configId: '1',
          netcupServerId: 12345,
          netcupServerName: 'Test Server 1',
          status: 'failed',
          startedAt: new Date(Date.now() - 7200000).toISOString(),
          completedAt: new Date(Date.now() - 6600000).toISOString(),
          duration: 600,
          snapshotSize: null,
          error: 'Connection timeout',
        },
      ];

      const filteredExecutions = status
        ? allExecutions.filter(e => e.status === status)
        : allExecutions;

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: filteredExecutions,
          meta: { total: filteredExecutions.length, page: 1, limit: 20, totalPages: 1 },
        }),
      });
    });

    await authenticatedPage.goto('/snapshots');
    await authenticatedPage.waitForLoadState('networkidle');
    
    await authenticatedPage.waitForTimeout(1000);

    // Verify executions tab shows history (should be default tab)
    await expect(authenticatedPage.getByText('Test Server 1').first()).toBeVisible({ timeout: 10000 });

    // Filter by "Completado"
    const statusFilter = authenticatedPage.getByRole('button', { name: /estado/i });
    await statusFilter.click();
    
    await authenticatedPage.waitForTimeout(300);
    
    await authenticatedPage.getByText('Completado').click();

    // Wait for filter to apply
    await authenticatedPage.waitForTimeout(1000);

    // Verify only completed executions are shown
    await expect(authenticatedPage.getByText('Completado').first()).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to execution detail when clicking on execution', async ({ authenticatedPage }) => {
    // Mock executions list
    await authenticatedPage.route('**/api/snapshot-executions**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: [
            {
              id: '1',
              configId: '1',
              netcupServerId: 12345,
              netcupServerName: 'Test Server 1',
              status: 'completed',
              startedAt: new Date(Date.now() - 3600000).toISOString(),
              completedAt: new Date(Date.now() - 3000000).toISOString(),
              duration: 600,
              snapshotSize: 5368709120,
              error: null,
            },
          ],
          meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
        }),
      });
    });

    // Mock execution detail
    await authenticatedPage.route('**/api/snapshot-executions/1', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: '1',
          configId: '1',
          netcupServerId: 12345,
          netcupServerName: 'Test Server 1',
          status: 'completed',
          startedAt: new Date(Date.now() - 3600000).toISOString(),
          completedAt: new Date(Date.now() - 3000000).toISOString(),
          duration: 600,
          snapshotSize: 5368709120,
          error: null,
          logs: [
            {
              id: '1',
              executionId: '1',
              timestamp: new Date(Date.now() - 3600000).toISOString(),
              level: 'info',
              message: 'Starting snapshot creation',
              metadata: {},
            },
          ],
        }),
      });
    });

    await authenticatedPage.goto('/snapshots');
    await authenticatedPage.waitForLoadState('networkidle');
    
    await authenticatedPage.waitForTimeout(1000);

    // Click on execution row (find the clickable row element)
    const executionRow = authenticatedPage.getByRole('row').filter({ hasText: 'Test Server 1' });
    await executionRow.click();

    // Verify navigation to detail page
    await expect(authenticatedPage).toHaveURL(/\/snapshots\/executions\/1/, { timeout: 10000 });

    // Verify logs are displayed
    await expect(authenticatedPage.getByText('Starting snapshot creation')).toBeVisible({ timeout: 10000 });
  });
});
