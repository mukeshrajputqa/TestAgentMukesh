import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly dashboardHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.dashboardHeading = page.getByRole('heading', { name: 'Dashboard', exact: true });
  }

  async waitForLandingPage(): Promise<void> {
    await expect(this.sidePanel).toBeVisible();
    await expect(this.dashboardHeading).toBeVisible();
    await this.expectRequiredCards();
  }

  async expectRequiredCards(): Promise<void> {
    for (const name of [
      'Time at Work',
      'My Actions',
      'Quick Launch',
      'Buzz Latest Posts',
      'Employees on Leave Today',
    ]) {
      await expect(this.page.getByText(name, { exact: true })).toBeVisible();
    }
  }

  card(name: string): Locator {
    return this.page.getByText(name, { exact: true });
  }

  quickLaunchAction(name: string): Locator {
    return this.page.getByRole('button', { name, exact: true });
  }

  async triggerQuickLaunch(name: string, routePath: string): Promise<void> {
    const routeResponse = this.page.waitForResponse((response) =>
      new URL(response.url()).pathname === routePath
      && response.request().method() === 'GET',
    );
    await this.quickLaunchAction(name).click();
    const response = await routeResponse;
    expect(response.status()).toBeLessThan(500);
    await this.waitForPageReady();
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }

  async expectProfile(name: string): Promise<void> {
    await expect(this.topHeader.getByText(name, { exact: true })).toBeVisible();
  }

  async currentProfileName(): Promise<string> {
    const profileName = this.page.locator('.oxd-userdropdown-name');
    await expect(profileName).toBeVisible();
    const name = await profileName.textContent();
    expect(name?.trim()).not.toBe('');
    return name?.trim() ?? '';
  }

  async expectDashboardNavigationActive(): Promise<void> {
    await expect(this.sideMenuItem('Dashboard')).toHaveClass(/active/);
  }

  async expectSidebarLayoutIntegrity(): Promise<void> {
    await expect.poll(async () =>
      (await this.sidePanel.boundingBox())?.width ?? Number.POSITIVE_INFINITY,
    ).toBeLessThan(100);

    const sidebar = await this.sidePanel.boundingBox();
    const dashboardHeading = await this.dashboardHeading.boundingBox();
    expect(sidebar).not.toBeNull();
    expect(dashboardHeading).not.toBeNull();
    if (sidebar && dashboardHeading) {
      expect(dashboardHeading.x).toBeGreaterThanOrEqual(sidebar.x + sidebar.width);
    }

    for (const name of [
      'Time at Work',
      'My Actions',
      'Quick Launch',
      'Buzz Latest Posts',
      'Employees on Leave Today',
    ]) {
      const cardHeading = this.page.getByText(name, { exact: true });
      await expect(cardHeading).toBeVisible();
      const overflow = await cardHeading.evaluate((element) => {
        const card = element.closest('.orangehrm-dashboard-widget');
        return card ? card.scrollWidth > card.clientWidth : false;
      });
      expect(overflow).toBe(false);
    }
  }
}
