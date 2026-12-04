import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type AdminUserFilters = {
  username: string;
  userRole: 'Admin' | 'ESS';
  employeeName: string;
  employeeSuggestion: string;
  status: 'Enabled' | 'Disabled';
};

export class AdminUsersPage extends BasePage {
  readonly systemUsersHeading: Locator;
  readonly usernameField: Locator;
  readonly userRoleTrigger: Locator;
  readonly employeeNameField: Locator;
  readonly statusTrigger: Locator;
  readonly resetButton: Locator;
  readonly searchButton: Locator;
  readonly resultsTable: Locator;
  readonly resultsSummary: Locator;
  private readonly filterPanel: Locator;

  constructor(page: Page) {
    super(page);
    this.systemUsersHeading = page.getByRole('heading', {
      name: 'System Users',
      exact: true,
    });
    this.filterPanel = this.systemUsersHeading
      .locator('..')
      .locator('..')
      .locator('..');
    this.usernameField = this.fieldGroup('Username').getByRole('textbox');
    this.userRoleTrigger = this.fieldGroup('User Role').getByText('-- Select --', {
      exact: true,
    });
    this.employeeNameField = page.getByPlaceholder('Type for hints...', {
      exact: true,
    });
    this.statusTrigger = this.fieldGroup('Status').getByText('-- Select --', {
      exact: true,
    });
    this.resetButton = page.getByRole('button', { name: 'Reset', exact: true });
    this.searchButton = page.getByRole('button', { name: 'Search', exact: true });
    this.resultsTable = page.getByRole('table');
    this.resultsSummary = page.getByText(/\(\d+\) Records? Found/, { exact: true });
  }

  private fieldGroup(label: string): Locator {
    return this.filterPanel
      .getByText(label, { exact: true })
      .locator('..')
      .locator('..');
  }

  async openFromSidebar(): Promise<void> {
    await this.navigateToModule('Admin');
    await this.page.waitForURL(/\/web\/index\.php\/admin\/viewSystemUsers$/);
    await expect(this.systemUsersHeading).toBeVisible();
    await expect(this.resultsTable).toBeVisible();
  }

  async expectDefaultFilters(): Promise<void> {
    await expect(this.systemUsersHeading).toBeVisible();
    await expect(this.usernameField).toBeVisible();
    await expect(this.usernameField).toBeEnabled();
    await expect(this.userRoleTrigger).toBeVisible();
    await expect(this.employeeNameField).toBeVisible();
    await expect(this.statusTrigger).toBeVisible();
    await expect(this.resetButton).toBeVisible();
    await expect(this.searchButton).toBeVisible();
  }

  async selectDropdown(label: 'User Role' | 'Status', value: string): Promise<void> {
    await this.fieldGroup(label).getByText('-- Select --', { exact: true }).click();
    const option = this.page.getByRole('option', { name: value, exact: true });
    await expect(option).toBeVisible();
    await option.click();
    await expect(this.fieldGroup(label).getByText(value, { exact: true })).toBeVisible();
  }

  async fillEmployeeName(value: string, suggestion: string): Promise<void> {
    await this.employeeNameField.fill(value);
    const option = this.page.getByRole('option', { name: suggestion, exact: true });
    await expect(option).toBeVisible();
    await option.click();
    await expect(option).toBeHidden();
    const selectedValue = await this.employeeNameField.inputValue();
    expect(selectedValue.replace(/\s+/g, ' ').trim()).toBe(suggestion);
  }

  async applyFilters(filters: AdminUserFilters): Promise<void> {
    await this.usernameField.fill(filters.username);
    await this.selectDropdown('User Role', filters.userRole);
    await this.fillEmployeeName(filters.employeeName, filters.employeeSuggestion);
    await this.selectDropdown('Status', filters.status);
  }

  async search(): Promise<void> {
    const resultsResponse = this.page.waitForResponse((response) =>
      new URL(response.url()).pathname.endsWith('/api/v2/admin/users')
      && response.request().method() === 'GET',
    );
    await this.searchButton.click();
    const response = await resultsResponse;
    expect(response.status()).toBe(200);
    await expect(this.resultsTable).toBeVisible();
    await expect(this.resultsSummary).toBeVisible();
  }

  async resetFilters(): Promise<void> {
    const resultsResponse = this.page.waitForResponse((response) =>
      new URL(response.url()).pathname.endsWith('/api/v2/admin/users')
      && response.request().method() === 'GET',
    );
    await this.resetButton.click();
    const response = await resultsResponse;
    expect(response.status()).toBe(200);
    await this.expectResetValues();
  }

  async expectResetValues(): Promise<void> {
    await expect(this.usernameField).toHaveValue('');
    await expect(this.employeeNameField).toHaveValue('');
    await expect(this.employeeNameField).toHaveAttribute('placeholder', 'Type for hints...');
    await expect(this.fieldGroup('User Role').getByText('-- Select --', { exact: true })).toBeVisible();
    await expect(this.fieldGroup('Status').getByText('-- Select --', { exact: true })).toBeVisible();
  }

  async expectMatchingResult(filters: AdminUserFilters): Promise<void> {
    await expect(this.resultsSummary).toHaveText('(1) Record Found');
    const matchingRow = this.resultsTable
      .getByRole('row')
      .filter({ hasText: filters.username });
    await expect(matchingRow).toHaveCount(1);
    const cells = matchingRow.getByRole('cell');
    await expect(cells).toHaveCount(6);
    await expect(cells.nth(1)).toHaveText(filters.username);
    await expect(cells.nth(2)).toHaveText(filters.userRole);
    await expect(cells.nth(3)).toHaveText(filters.employeeName);
    await expect(cells.nth(4)).toHaveText(filters.status);
  }
}
