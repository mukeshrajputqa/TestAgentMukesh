import { expect, test } from '../fixtures/testFixtures';

const username = process.env.ORANGEHRM_USERNAME ?? 'Admin';
const password = process.env.ORANGEHRM_PASSWORD ?? 'admin123';
const requirementProfile = process.env.ORANGEHRM_PROFILE_NAME;
const isRequirementAccount = username === 'QAEngineer123';

test.describe('OrangeHRM navigation', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.loginAndWaitForLanding(username, password);
  });

  test('filters and restores the primary navigation menu', async ({ dashboardPage }) => {
    await dashboardPage.filterSidebar('Leave');
    await expect(dashboardPage.sideMenuItem('Leave')).toBeVisible();
    await expect(dashboardPage.primaryMenu.getByRole('link')).toHaveCount(1);

    await dashboardPage.clearSidebarFilter();
    await expect(dashboardPage.primaryMenu.getByRole('link')).toHaveCount(12);
  });

  const primaryModules = [
    ['Leave', '/web/index.php/leave'],
    ['Time', '/web/index.php/time'],
    ['My Info', '/web/index.php/pim'],
    ['Performance', '/web/index.php/performance'],
    ['Directory', '/web/index.php/directory'],
    ['Claim', '/web/index.php/claim'],
    ['Buzz', '/web/index.php/buzz'],
  ] as const;

  for (const [moduleName, urlPath] of primaryModules) {
    test(`navigates to ${moduleName} from the sidebar`, async ({ dashboardPage }) => {
      dashboardPage.startServerErrorTracking();
      await dashboardPage.navigateToModule(moduleName);

      await expect(dashboardPage.page).toHaveURL(new RegExp(urlPath));
      await expect(dashboardPage.sidePanel).toBeVisible();
      await expect(dashboardPage.topHeader).toBeVisible();
      await dashboardPage.expectNoServerErrors();
    });
  }

  test('returns to Dashboard from a secondary module', async ({ dashboardPage }) => {
    await dashboardPage.navigateTo('/web/index.php/leave/viewLeaveModule');
    await dashboardPage.navigateToModule('Dashboard');

    await dashboardPage.expectDashboardUrl();
    await dashboardPage.expectDashboardNavigationActive();
    await expect(dashboardPage.card('Employees on Leave Today')).toBeVisible();

    if (isRequirementAccount) {
      await expect(dashboardPage.page.getByText('Tony Stark', { exact: true })).toBeVisible();
      await expect(dashboardPage.page.getByText('04027992', { exact: true })).toBeVisible();
    }
  });

  const quickLaunchActions = [
    ['Apply Leave', '/web/index.php/leave/applyLeave', '/web/index.php/leave'],
    ['My Leave', '/web/index.php/leave/viewMyLeaveList', '/web/index.php/leave'],
    ['My Timesheet', '/web/index.php/time/viewMyTimesheet', '/web/index.php/time'],
  ] as const;

  for (const [actionName, routePath, urlPrefix] of quickLaunchActions) {
    test(`opens ${actionName} from Quick Launch`, async ({ dashboardPage }) => {
      await dashboardPage.triggerQuickLaunch(actionName, routePath);
      await expect(dashboardPage.page).toHaveURL(new RegExp(urlPrefix));
      await expect(dashboardPage.sidePanel).toBeVisible();
      await expect(dashboardPage.topHeader).toBeVisible();
    });
  }

  test('collapses and expands the sidebar without clipping Dashboard content', async ({
    dashboardPage,
  }) => {
    await dashboardPage.toggleSidebar();
    await dashboardPage.expectSidebarLayoutIntegrity();

    await dashboardPage.toggleSidebar();
    await expect(dashboardPage.sideMenuItem('Dashboard')).toBeVisible();
  });

  test('preserves the session across reload and blocks Dashboard access after logout', async ({
    dashboardPage,
    loginPage,
  }) => {
    await dashboardPage.waitForLandingPage();
    const profileName = await dashboardPage.currentProfileName();
    if (requirementProfile) {
      expect(profileName).toBe(requirementProfile);
    }

    await dashboardPage.reload();
    await dashboardPage.expectDashboardUrl();
    await dashboardPage.expectProfile(profileName);

    await dashboardPage.logoutAndWaitForLogin(profileName);
    await loginPage.expectLoginPage();

    await dashboardPage.page.goto('/web/index.php/dashboard/index', {
      waitUntil: 'domcontentloaded',
    });
    await dashboardPage.page.waitForURL(/\/web\/index\.php\/auth\/login$/);
    await loginPage.expectLoginPage();
    await expect(dashboardPage.dashboardHeading).not.toBeVisible();
  });
});
