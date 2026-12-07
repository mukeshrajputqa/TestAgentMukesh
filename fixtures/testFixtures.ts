import { test as base } from '@playwright/test';
import { AdminUsersPage } from '../pages/AdminUsersPage';
import { BasePage } from '../pages/BasePage';
import { DashboardPage } from '../pages/DashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { SidebarSearchPage } from '../pages/SidebarSearchPage';

type OrangeHRMFixtures = {
  basePage: BasePage;
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  adminUsersPage: AdminUsersPage;
  sidebarSearchPage: SidebarSearchPage;
};

export const test = base.extend<OrangeHRMFixtures>({
  basePage: async ({ page }, use) => {
    await use(new BasePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  adminUsersPage: async ({ page }, use) => {
    await use(new AdminUsersPage(page));
  },
  sidebarSearchPage: async ({ page }, use) => {
    await use(new SidebarSearchPage(page));
  },
});

export { expect } from '@playwright/test';
