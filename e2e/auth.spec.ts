import { test, expect } from '@playwright/test';

test.describe('Authentication redirects', () => {
  test('should redirect to /signin when accessing /snapshots without authentication', async ({ page }) => {
    await page.goto('/snapshots');
    await expect(page).toHaveURL('/signin');
  });

  test('should redirect to /snapshots when accessing /signin with authentication', async ({ page }) => {
    // Set authentication cookie
    await page.context().addCookies([{
      name: 'access_token',
      value: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IlRlc3QgVXNlciIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTUxNjIzOTAyMn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
    }]);

    await page.goto('/signin');
    await expect(page).toHaveURL('/snapshots');
  });
});
