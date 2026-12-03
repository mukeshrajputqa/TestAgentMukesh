import { expect, type Locator, type Page } from '@playwright/test';

export class BasePage {
  readonly page: Page;
  readonly sidebarSearch: Locator;
  readonly sidebarToggle: Locator;
  readonly sidePanel: Locator;
  readonly primaryMenu: Locator;
  readonly topHeader: Locator;
  private readonly serverErrors: number[] = [];

  constructor(page: Page) {
    this.page = page;
    this.sidePanel = page.getByRole('navigation', { name: 'Sidepanel', exact: true });
    this.sidebarSearch = this.sidePanel.getByRole('textbox', { name: 'Search', exact: true });
    this.primaryMenu = this.sidePanel.getByRole('list');
    // The live app exposes no accessible name or state for this toggle.
    this.sidebarToggle = page.locator('button.oxd-main-menu-button');
    this.topHeader = page.getByRole('banner', { exact: true });
  }

  async waitForPageReady(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  async navigateTo(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.waitForPageReady();
  }

  sideMenuItem(name: string): Locator {
    return this.primaryMenu.getByRole('link', { name, exact: true });
  }

  async navigateToModule(name: string): Promise<void> {
    const link = this.sideMenuItem(name);
    const href = await link.getAttribute('href');
    if (!href) {
      throw new Error(`Navigation link "${name}" has no href`);
    }

    const routeResponse = this.page.waitForResponse((response) =>
      new URL(response.url()).pathname === href
      && response.request().method() === 'GET',
    );
    await link.click();
    const response = await routeResponse;
    expect(response.status()).toBeLessThan(500);
    await this.waitForPageReady();
  }

  async expectDashboardUrl(): Promise<void> {
    await expect(this.page).toHaveURL(/\/web\/index\.php\/dashboard\/index$/);
  }

  startServerErrorTracking(): void {
    this.serverErrors.length = 0;
    this.page.on('response', (response) => {
      if (response.status() >= 500) {
        this.serverErrors.push(response.status());
      }
    });
  }

  async expectNoServerErrors(): Promise<void> {
    expect(this.serverErrors).toEqual([]);
  }

  async filterSidebar(value: string): Promise<void> {
    await this.sidebarSearch.fill(value);
  }

  async clearSidebarFilter(): Promise<void> {
    await this.sidebarSearch.clear();
  }

  async toggleSidebar(): Promise<void> {
    await this.sidebarToggle.click();
  }

  async logoutAndWaitForLogin(profileName: string): Promise<void> {
    const profileTrigger = this.topHeader.getByText(profileName, { exact: true });
    await expect(profileTrigger).toHaveCount(1);
    await profileTrigger.click();

    const logoutItem = this.page.getByRole('menuitem', { name: 'Logout', exact: true });
    const logoutResponse = this.page.waitForResponse((response) =>
      new URL(response.url()).pathname.endsWith('/auth/logout')
      && response.request().method() === 'GET',
    );
    await logoutItem.click();
    const response = await logoutResponse;
    expect(response.status()).toBeLessThan(400);

    await this.page.waitForURL(/\/web\/index\.php\/auth\/login$/);
    await this.waitForPageReady();
    await expect(this.page.getByPlaceholder('Username')).toBeVisible();
    await expect(this.page.getByPlaceholder('Password')).toBeVisible();
  }
}
