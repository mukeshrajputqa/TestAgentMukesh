import { expect, test } from '../fixtures/testFixtures';

const hasRequirementAccount = Boolean(process.env.ORANGEHRM_USERNAME);
const username = process.env.ORANGEHRM_USERNAME ?? 'Admin';
const password = process.env.ORANGEHRM_PASSWORD ?? 'admin123';
const requirementProfile = process.env.ORANGEHRM_PROFILE_NAME;

test.describe('OrangeHRM Navigation Requirements for QAEngineer123', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.login(username, password);
  });

  test('Filter primary navigation items using the sidebar search input', async ({ dashboardPage }) => {
    await dashboardPage.filterSidebar('Leave');
    await expect(dashboardPage.sideMenuItem('Leave')).toBeVisible();
    await expect(dashboardPage.page.locator('.oxd-main-menu-item')).toHaveCount(1);

    await dashboardPage.clearSidebarFilter();
    await expect(dashboardPage.page.locator('.oxd-main-menu-item')).toHaveCount(12);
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
    test(`Navigate to ${moduleName} from the left navigation rail`, async ({ dashboardPage }) => {
      dashboardPage.startServerErrorTracking();
      await dashboardPage.navigateToModule(moduleName);

      await expect(dashboardPage.page).toHaveURL(new RegExp(urlPath));
      await expect(dashboardPage.page.locator('.oxd-layout-context')).toBeVisible();
      await dashboardPage.expectNoServerErrors();
    });
  }

  test('Return to Dashboard from a secondary module', async ({ dashboardPage }) => {
    await dashboardPage.open('/web/index.php/leave/viewLeaveModule');
    await dashboardPage.navigateToModule('Dashboard');

    await dashboardPage.expectDashboardUrl();
    await dashboardPage.expectDashboardNavigationActive();

    const leaveCard = dashboardPage.card('Employees on Leave Today');
    await expect(leaveCard).toBeVisible();
    if (hasRequirementAccount) {
      await expect(leaveCard).toContainText('Tony Stark');
      await expect(leaveCard).toContainText('04027992');
    }
  });

  const quickLaunchActions = [
    ['Apply Leave', '/web/index.php/leave'],
    ['My Leave', '/web/index.php/leave'],
    ['My Timesheet', '/web/index.php/time'],
  ] as const;

  for (const [actionName, urlPath] of quickLaunchActions) {
    test(`Trigger ${actionName} Quick Launch from the Dashboard`, async ({ dashboardPage }) => {
      await dashboardPage.triggerQuickLaunch(actionName);
      await expect(dashboardPage.page).toHaveURL(new RegExp(urlPath));
      await expect(dashboardPage.page.locator('.oxd-layout-context')).toBeVisible();
    });
  }

  test('Toggle left sidebar collapse and verify layout integrity', async ({ dashboardPage }) => {
    await dashboardPage.toggleSidebar();
    await dashboardPage.expectSidebarLayoutIntegrity();

    await dashboardPage.toggleSidebar();
    await expect(dashboardPage.sideMenuItem('Dashboard')).toBeVisible();
  });

  test('Preserve session across page reload and guard post-logout Dashboard access', async ({ dashboardPage }) => {
    await dashboardPage.expectRequiredCards();

    const liveProfile = await dashboardPage.profileDropdown
      .locator('.oxd-userdropdown-name')
      .textContent();
    expect(liveProfile?.trim()).not.toBe('');
    // TODO(requirement-sync): Assert QAFirstName QALastName9438163 when the requirement account is available.
    if (requirementProfile) {
      await dashboardPage.expectProfile(requirementProfile);
    }

    await dashboardPage.reload();
    await dashboardPage.expectDashboardUrl();
    if (requirementProfile) {
      await dashboardPage.expectProfile(requirementProfile);
    } else {
      await expect(dashboardPage.profileDropdown).toBeVisible();
    }

    await dashboardPage.logout();
    await expect(dashboardPage.page).toHaveURL(/\/web\/index\.php\/auth\/login$/);

    await dashboardPage.page.goto('/web/index.php/dashboard/index');
    await expect(dashboardPage.page).toHaveURL(/\/web\/index\.php\/auth\/login$/);
    await expect(dashboardPage.dashboardHeading).not.toBeVisible();
  });
});
