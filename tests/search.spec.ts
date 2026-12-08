import { expect, test } from '../fixtures/testFixtures';

const username = process.env.ORANGEHRM_USERNAME ?? 'Admin';
const password = process.env.ORANGEHRM_PASSWORD ?? 'admin123';

const primaryModules = [
  'Admin',
  'PIM',
  'Leave',
  'Time',
  'Recruitment',
  'My Info',
  'Performance',
  'Dashboard',
  'Directory',
  'Maintenance',
  'Claim',
  'Buzz',
] as const;

test.beforeEach(async ({ loginPage, sidebarSearchPage }) => {
  await loginPage.loginAndWaitForLanding(username, password);
  await expect(sidebarSearchPage.searchField).toBeVisible();
});

test.afterEach(async ({ basePage, dashboardPage, page }) => {
  if (!page.url().includes('/auth/login')) {
    if (!page.url().includes('/web/index.php/dashboard/index')) {
      await dashboardPage.navigateTo('/web/index.php/dashboard/index');
    }
    const profileName = await dashboardPage.currentProfileName();
    await basePage.logoutAndWaitForLogin(profileName);
  }
});

test.describe('Left Navigation Menu Search', () => {
  test.describe.configure({ mode: 'serial' });

  for (const moduleName of primaryModules) {
    test(`Search displays only ${moduleName}`, async ({ sidebarSearchPage }) => {
      await sidebarSearchPage.filter(moduleName);
      await sidebarSearchPage.expectVisibleModule(moduleName);
    });
  }

  test('Search matches partial case-insensitive keyword', async ({
    sidebarSearchPage,
  }) => {
    await sidebarSearchPage.filter('per');
    await sidebarSearchPage.expectVisibleModule('Performance');
  });

  test('Search with mixed case multi-word module name', async ({
    sidebarSearchPage,
  }) => {
    await sidebarSearchPage.filter('mY iNfO');
    await sidebarSearchPage.expectVisibleModule('My Info');
  });

  test('Search with no-match keyword hides all menu items', async ({
    sidebarSearchPage,
  }) => {
    await sidebarSearchPage.filter('XYZ123');
    await sidebarSearchPage.expectNoVisibleModules();
  });

  test('Clear Search restores all primary menu items', async ({
    sidebarSearchPage,
  }) => {
    await sidebarSearchPage.filter('Admin');
    await sidebarSearchPage.expectVisibleModule('Admin');
    await sidebarSearchPage.clear();
    await sidebarSearchPage.expectVisibleModules(primaryModules);
  });

  test('Click filtered Leave result opens the Leave module', async ({
    sidebarSearchPage,
    page,
  }) => {
    await sidebarSearchPage.filter('Leave');
    await sidebarSearchPage.clickLeaveResult();
    await expect(page).toHaveURL(/\/web\/index\.php\/leave/);
  });

  for (const invalidInput of [
    '@#$%',
    '<script>alert(1)</script>',
    "' OR '1'='1",
  ] as const) {
    test(`Special-character search hides menu items: ${invalidInput}`, async ({
      sidebarSearchPage,
    }) => {
      await sidebarSearchPage.filter(invalidInput);
      await sidebarSearchPage.expectNoVisibleModules();
    });
  }

  test('Very long no-match search hides all menu items', async ({
    sidebarSearchPage,
  }) => {
    await sidebarSearchPage.filter(
      'AdministrationModuleNameThatDoesNotExistInOrangeHRMNavigationSidebar1234567890',
    );
    await sidebarSearchPage.expectNoVisibleModules();
  });
});

test.describe('Requirement vs. live-app mismatches', () => {
  test('Press Enter on Leave Search navigates to Leave', async ({
    sidebarSearchPage,
    page,
  }) => {
    await sidebarSearchPage.filter('Leave');
    await sidebarSearchPage.pressEnter();
    // TODO(requirement-sync): Live Enter behavior stays on Dashboard; requirement expects Leave.
    await expect(page).toHaveURL(/\/web\/index\.php\/leave/);
  });

  for (const [searchInput, expectedModule] of [
    ['  Admin', 'Admin'],
    ['Admin  ', 'Admin'],
    ['  PIM  ', 'PIM'],
  ] as const) {
    test(`Whitespace mismatch: ${JSON.stringify(searchInput)} expected ${expectedModule}`, async ({
      sidebarSearchPage,
    }) => {
      await sidebarSearchPage.filter(searchInput);
      // TODO(requirement-sync): Gherkin expects surrounding whitespace to match expectedModule.
      await sidebarSearchPage.expectVisibleModule(expectedModule);
    });
  }
});
