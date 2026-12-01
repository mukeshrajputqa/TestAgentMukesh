import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly dashboardHeading: Locator;
  readonly profileDropdown: Locator;
  readonly logoutItem: Locator;
  readonly quickLaunchCard: Locator;

  constructor(page: Page) {
    super(page);
    this.dashboardHeading = page.getByRole('heading', { name: 'Dashboard' });
    this.profileDropdown = page.locator('.oxd-userdropdown-tab');
    this.logoutItem = page.getByRole('menuitem', { name: 'Logout' });
    this.quickLaunchCard = page
      .locator('.orangehrm-dashboard-widget')
      .filter({ hasText: 'Quick Launch' });
  }

  async expectRequiredCards(): Promise<void> {
    for (const name of [
      'Time at Work',
      'My Actions',
      'Quick Launch',
      'Buzz Latest Posts',
      'Employees on Leave Today',
    ]) {
      await expect(
        this.page.locator('.orangehrm-dashboard-widget-name', { hasText: name }),
      ).toBeVisible();
    }
  }

  card(name: string): Locator {
    if (name === 'Employees on Leave Today') {
      return this.page.locator(
        '.oxd-sheet.orangehrm-dashboard-widget.emp-leave-chart',
      );
    }
    return this.page
      .locator('.orangehrm-dashboard-widget')
      .filter({ hasText: name });
  }

  quickLaunchAction(name: string): Locator {
    return this.quickLaunchCard.getByRole('button', { name, exact: true });
  }

  async triggerQuickLaunch(name: string): Promise<void> {
    await this.quickLaunchAction(name).click();
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }

  async logout(): Promise<void> {
    await this.profileDropdown.click();
    await this.logoutItem.click();
  }

  async expectProfile(name: string): Promise<void> {
    await expect(this.profileDropdown).toContainText(name);
  }

  async expectDashboardNavigationActive(): Promise<void> {
    await expect(this.sideMenuItem('Dashboard')).toHaveClass(/active/);
  }

  async expectSidebarLayoutIntegrity(): Promise<void> {
    const header = await this.page.locator('.oxd-topbar').boundingBox();
    const sidebar = await this.sidePanel.boundingBox();
    expect(header).not.toBeNull();
    expect(sidebar).not.toBeNull();
    if (header && sidebar) {
      expect(sidebar.y).toBeGreaterThanOrEqual(header.y);
      expect(sidebar.y + sidebar.height).toBeGreaterThan(header.y);
    }

    const cards = this.page.locator('.orangehrm-dashboard-widget');
    for (const card of await cards.all()) {
      await expect(card).toBeVisible();
      const overflow = await card.evaluate(
        (element) => element.scrollWidth > element.clientWidth,
      );
      expect(overflow).toBe(false);
    }
  }
}
