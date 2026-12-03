import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { DashboardPage } from './DashboardPage';

export class LoginPage extends BasePage {
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    super(page);
    this.username = page.getByPlaceholder('Username');
    this.password = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
  }

  async gotoAndWait(): Promise<void> {
    const loginPageResponse = this.page.waitForResponse((response) =>
      new URL(response.url()).pathname.endsWith('/auth/login')
      && response.request().method() === 'GET',
    );
    await this.navigateTo('/web/index.php/auth/login');
    const response = await loginPageResponse;
    expect(response.status()).toBeLessThan(400);
    await expect(this.username).toBeVisible();
    await expect(this.password).toBeVisible();
  }

  async loginAndWaitForLanding(username: string, password: string): Promise<void> {
    await this.gotoAndWait();
    await this.username.fill(username);
    await this.password.fill(password);

    const authResponse = this.page.waitForResponse((response) =>
      new URL(response.url()).pathname.endsWith('/auth/validate')
      && response.request().method() === 'POST',
    );
    await this.loginButton.click();
    const response = await authResponse;
    expect(response.status()).toBeLessThan(400);

    await this.page.waitForURL(/\/web\/index\.php\/dashboard\/index$/);
    await this.waitForPageReady();
    await new DashboardPage(this.page).waitForLandingPage();
  }

  async expectLoginPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/web\/index\.php\/auth\/login$/);
    await expect(this.loginButton).toBeVisible();
    await expect(this.username).toBeVisible();
    await expect(this.password).toBeVisible();
  }
}
