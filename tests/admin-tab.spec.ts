import { expect, test } from '../fixtures/testFixtures';
import type { AdminUserFilters } from '../pages/AdminUsersPage';

const username = process.env.ORANGEHRM_USERNAME ?? 'Admin';
const password = process.env.ORANGEHRM_PASSWORD ?? 'admin123';

const userSearchExamples: AdminUserFilters[] = [
  {
    username: 'Admin',
    userRole: 'Admin',
    employeeName: 'hola Paiva904',
    status: 'Enabled',
  },
  {
    username: 'mlopez',
    userRole: 'ESS',
    employeeName: 'Maria Lopez',
    status: 'Enabled',
  },
];

test.describe('Admin Tab Navigation and System Users Filter Fields', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ loginPage, adminUsersPage }) => {
    await loginPage.loginAndWaitForLanding(username, password);
    await adminUsersPage.openFromSidebar();
  });

  test.afterEach(async ({ basePage, dashboardPage, page }) => {
    if (!page.url().includes('/auth/login')) {
      const profileName = await dashboardPage.currentProfileName();
      await basePage.logoutAndWaitForLogin(profileName);
    }
  });

  test('Navigate to Admin and display System Users filter fields', async ({
    adminUsersPage,
    page,
  }) => {
    await expect(page).toHaveURL(/\/web\/index\.php\/admin\/viewSystemUsers$/);
    await adminUsersPage.expectDefaultFilters();
  });

  for (const filters of userSearchExamples) {
    test(`Search system users for ${filters.username}`, async ({ adminUsersPage }) => {
      await adminUsersPage.applyFilters(filters);
      await adminUsersPage.search();
      await adminUsersPage.expectMatchingResult(filters);
    });
  }

  test('Reset System Users filter fields back to default states', async ({
    adminUsersPage,
  }) => {
    await adminUsersPage.applyFilters(userSearchExamples[0]);
    await adminUsersPage.reset();
    await adminUsersPage.expectResetValues();
  });
});
