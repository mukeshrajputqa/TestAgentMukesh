import { expect, type Locator, type Page } from '@playwright/test';

export class BasePage {
  readonly page: Page;
  readonly sidePanel: Locator;
  readonly sidebarSearch: Locator;
  readonly sidebarToggle: Locator;
  readonly topHeader: Locator;
  private serverErrors: number[] = [];

  constructor(page: Page) {
    this.page = page;
    this.sidePanel = page.locator('.oxd-sidepanel');
    this.sidebarSearch = page.getByPlaceholder('Search');
    this.sidebarToggle = page.locator('button.oxd-main-menu-button');
    this.topHeader = page.locator('.oxd-topbar');
  }

  async open(path = '/'): Promise<void> {
    await this.page.goto(path);
  }

  sideMenuItem(name: string): Locator {
    return this.page.getByRole('navigation', { name: 'Sidepanel' }).getByRole('link', {
      name,
      exact: true,
    });
  }

  async navigateToModule(name: string): Promise<void> {
    await this.sideMenuItem(name).click();
  }

  startServerErrorTracking(): void {
    this.serverErrors = [];
    this.page.on('response', (response) => {
      if (response.status() >= 500) {
        this.serverErrors.push(response.status());
      }
    });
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

  async expectDashboardUrl(): Promise<void> {
    await expect(this.page).toHaveURL(/\/web\/index\.php\/dashboard\/index$/);
  }

  async expectNoServerErrors(): Promise<void> {
    await expect(this.serverErrors).toEqual([]);
  }
}
