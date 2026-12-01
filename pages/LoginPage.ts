import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    super(page);
    this.username = page.getByPlaceholder('Username');
    this.password = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
  }

  async login(username: string, password: string): Promise<void> {
    await this.open('/web/index.php/auth/login');
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
    await this.expectDashboardUrl();
  }

  async expectLoginPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/web\/index\.php\/auth\/login$/);
    await expect(this.loginButton).toBeVisible();
  }
}
