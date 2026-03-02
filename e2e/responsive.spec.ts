import { test, expect } from './fixtures';

test.describe('Responsive Design', () => {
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

  test('should show hamburger menu on mobile viewport', async ({ authenticatedPage }) => {
    // Set mobile viewport
    await authenticatedPage.setViewportSize({ width: 375, height: 667 });

    await authenticatedPage.goto('/snapshots');
    await authenticatedPage.waitForLoadState('networkidle');
    
    await authenticatedPage.waitForTimeout(500);

    // Verify hamburger button is visible
    const hamburger = authenticatedPage.locator('button').filter({ hasText: /☰|menu/i }).or(authenticatedPage.locator('[aria-label*="menu"]')).first();
    await expect(hamburger).toBeVisible({ timeout: 10000 });

    // Click hamburger to open sidebar
    await hamburger.click();

    // Wait for sidebar animation
    await authenticatedPage.waitForTimeout(500);

    // Verify sidebar content is visible (as drawer)
    await expect(authenticatedPage.getByText(/netcup|dashboard/i).first()).toBeVisible({ timeout: 5000 });
  });

  test('should show sidebar on desktop viewport', async ({ authenticatedPage }) => {
    // Set desktop viewport
    await authenticatedPage.setViewportSize({ width: 1280, height: 720 });

    await authenticatedPage.goto('/snapshots');
    await authenticatedPage.waitForLoadState('networkidle');
    
    await authenticatedPage.waitForTimeout(500);

    // Verify sidebar is visible
    await expect(authenticatedPage.getByText(/netcup|dashboard/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('should adapt layout on tablet viewport', async ({ authenticatedPage }) => {
    // Set tablet viewport
    await authenticatedPage.setViewportSize({ width: 768, height: 1024 });

    await authenticatedPage.goto('/snapshots');
    await authenticatedPage.waitForLoadState('networkidle');
    
    await authenticatedPage.waitForTimeout(500);

    // Verify page loads correctly - check for tabs
    await expect(authenticatedPage.getByRole('tab', { name: /ejecuciones/i })).toBeVisible({ timeout: 10000 });
    await expect(authenticatedPage.getByRole('tab', { name: /configuraciones/i })).toBeVisible({ timeout: 10000 });
  });
});
