import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SidebarSearchPage extends BasePage {
  readonly searchField: Locator;
  readonly leaveLink: Locator;

  constructor(page: Page) {
    super(page);
    this.searchField = this.sidePanel.getByRole('textbox', {
      name: 'Search',
      exact: true,
    });
    this.leaveLink = this.primaryMenu.getByRole('link', {
      name: 'Leave',
      exact: true,
    });
  }

  async expectVisibleModule(moduleName: string): Promise<void> {
    await expect(this.primaryMenu.getByRole('link')).toHaveCount(1);
    await expect(
      this.primaryMenu.getByRole('link', { name: moduleName, exact: true }),
    ).toBeVisible();
  }

  async expectVisibleModules(moduleNames: readonly string[]): Promise<void> {
    await expect(this.primaryMenu.getByRole('link')).toHaveCount(moduleNames.length);
    for (const moduleName of moduleNames) {
      await expect(
        this.primaryMenu.getByRole('link', { name: moduleName, exact: true }),
      ).toBeVisible();
    }
  }

  async expectNoVisibleModules(): Promise<void> {
    await expect(this.primaryMenu.getByRole('link')).toHaveCount(0);
  }

  async filter(value: string): Promise<void> {
    await this.searchField.fill(value);
  }

  async clear(): Promise<void> {
    await this.searchField.clear();
  }

  async clickLeaveResult(): Promise<void> {
    const leaveUrl = this.leaveLink;
    await expect(leaveUrl).toBeVisible();
    await this.navigateToModule('Leave');
  }

  async pressEnter(): Promise<void> {
    await this.searchField.press('Enter');
  }
}
