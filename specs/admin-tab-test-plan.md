# OrangeHRM Admin Tab - Playwright TypeScript Test Plan

## Environment & Scope

- **Target URL / base URL:** `https://opensource-demo.orangehrmlive.com/`; `playwright.config.ts` uses `ORANGEHRM_BASE_URL` when supplied and otherwise this live demo URL.
- **Gherkin source:** [`requirements/requirement_Admintab.md`](../requirements/requirement_Admintab.md).
- **Live application:** OrangeHRM OS 5.9 public demo. The Admin User Management route is `/web/index.php/admin/viewSystemUsers`.
- **Authentication strategy:** Each test should start in a fresh browser context, sign in with credentials loaded from local `.env` or CI secrets, then navigate to Admin. The public demo login page displays a working demo account; `.env.example` contains the current demo defaults. Do not copy credentials into test code.
- **Storage state:** Do not share storage state between tests. Each scenario is read-only and can establish its own login state.
- **Execution:** Existing Playwright configuration is sequential (`fullyParallel: false`, `workers: 1`) across Chromium, Firefox, and WebKit. Retain sequential execution unless the public demo is proven stable under concurrent queries.
- **Out of scope:** Creating, editing, or deleting system users; validating other Admin submenus; role permissions; and non-English UI behavior.

## Target TypeScript Architecture

Existing repository structure:

- `playwright.config.ts` configures the public demo base URL and loads `.env` via `dotenv`.
- `pages/` contains `BasePage.ts`, `DashboardPage.ts`, and `LoginPage.ts`; no Admin page object exists.
- `fixtures/testFixtures.ts` exposes typed Base, Login, and Dashboard page fixtures.
- `tests/` contains an existing `navigation.spec.ts`; do not mix the Admin User Management cases into that navigation suite.
- `specs/` already exists.

Implemented TypeScript files:

- `pages/AdminUsersPage.ts` handles navigation, filter fields, autocomplete, dropdowns, reset/search actions, and result assertions.
- `fixtures/testFixtures.ts` exposes a typed `adminUsersPage` fixture.
- `tests/admin-tab.spec.ts` covers the Admin User Management scenario and both Gherkin example rows, serially.
- Tests reuse `LoginPage.loginAndWaitForLanding(...)` and `BasePage.navigateToModule('Admin')`; each test logs out and waits for the login form in `afterEach`.

## Locator & Component Inventory

Locators and values below were observed on the live page. Prefer exact accessible role/name or placeholder queries where available. Several visible field labels are not associated with their inputs; see Blockers & Requirement Sync Notes.

| UI element | Live observation / Playwright locator guidance | Target Page Object |
|---|---|---|
| Admin navigation item | `getByRole('link', { name: 'Admin', exact: true })` | `BasePage` |
| Admin page heading | Heading `Admin` and secondary heading `/ User Management`; final URL `/web/index.php/admin/viewSystemUsers` | `AdminUsersPage` |
| System Users section | `getByRole('heading', { name: 'System Users', exact: true })` | `AdminUsersPage` |
| Username field | Visible label `Username`; textbox is enabled but has no placeholder, accessible name, or associated `<label for>`. Scope its textbox to the field group identified by the exact `Username` label. | `AdminUsersPage` |
| User Role | Visible label `User Role`; trigger displays `-- Select --`. It is a custom dropdown without a native `<select>` or exposed combobox role. Scope the trigger to the field group, then choose options by role. | `AdminUsersPage` |
| User Role options | `getByRole('option', { name: 'Admin', exact: true })`, `getByRole('option', { name: 'ESS', exact: true })`; default option is `-- Select --`. | `AdminUsersPage` |
| Employee Name field | `getByPlaceholder('Type for hints...')`; typing exposes employee suggestions as role `option`. | `AdminUsersPage` |
| Employee Name suggestions | For input `hola Paiva904`, the suggestion was `hola Afonso Paiva904`; for `Maria Lopez`, the suggestion was `Maria Lopez`. Select the exact live suggestion before searching. | `AdminUsersPage` |
| Status | Visible label `Status`; custom dropdown displays `-- Select --` by default. Scope its trigger to the field group. | `AdminUsersPage` |
| Status options | `getByRole('option', { name: 'Enabled', exact: true })` and `getByRole('option', { name: 'Disabled', exact: true })`. | `AdminUsersPage` |
| Search button | `getByRole('button', { name: 'Search', exact: true })` | `AdminUsersPage` |
| Reset button | `getByRole('button', { name: 'Reset', exact: true })` | `AdminUsersPage` |
| Results table | `getByRole('table')`; table headings are Username, User Role, Employee Name, Status, Actions. Rows are exposed as `getByRole('row')`. | `AdminUsersPage` |
| Results summary | Live text was `(11) Records Found` before filtering and `(1) Record Found` for each example search. | `AdminUsersPage` |

## Independent Test Scenarios (Gherkin-Mapped)

Each scenario starts with a fresh authenticated context, opens the Admin navigation item, and waits for `/web/index.php/admin/viewSystemUsers` and the `System Users` heading before interacting. The filters are read-only; the test data is not modified.

### ADM-01: Navigate to Admin and display System Users filter fields

- **Source:** `Scenario: Navigate to the Admin tab and display System Users filter fields`
- **Preconditions / fresh state:** Authenticated session on any page with the left navigation visible.
- **Steps:**
  1. Click the exact `Admin` link in the left navigation.
  2. Wait for the Admin User Management route and the `System Users` heading.
  3. Inspect Username, User Role, Employee Name, Status, Reset, and Search.
- **Assertions:**
  - URL ends with `/web/index.php/admin/viewSystemUsers`.
  - `System Users` is visible.
  - Username textbox is visible and enabled.
  - User Role and Status show `-- Select --`.
  - Employee Name textbox is visible with placeholder `Type for hints...`.
  - Reset and Search buttons are visible.
- **Parallelization:** Independent; no data writes. Current configuration remains sequential.

### ADM-02: Search for Admin / Admin / hola Paiva904 / Enabled

- **Source:** First row of `Scenario Outline: Enter values into System Users filter fields and run a search`.
- **Preconditions / fresh state:** Logged into Admin User Management with cleared/default filters.
- **Inputs:** Username `Admin`; User Role `Admin`; Employee Name text `hola Paiva904`; Status `Enabled`.
- **Steps:**
  1. Fill Username with `Admin`.
  2. Select `Admin` from User Role.
  3. Fill Employee Name with `hola Paiva904`, wait for the autocomplete option, and select `hola Afonso Paiva904`.
  4. Select `Enabled` from Status and click Search.
- **Assertions:** Results update to one record; the matching row displays Username `Admin`, User Role `Admin`, Employee Name `hola Paiva904`, and Status `Enabled`.
- **Live data note:** The autocomplete suggestion expands the typed name with the middle name `Afonso`, while the result table displays the shorter `hola Paiva904` name.
- **Parallelization:** Independent, read-only scenario.

### ADM-03: Search for mlopez / ESS / Maria Lopez / Enabled

- **Source:** Second row of `Scenario Outline: Enter values into System Users filter fields and run a search`.
- **Preconditions / fresh state:** Logged into Admin User Management with cleared/default filters.
- **Inputs:** Username `mlopez`; User Role `ESS`; Employee Name `Maria Lopez`; Status `Enabled`.
- **Steps:**
  1. Fill Username with `mlopez`.
  2. Select `ESS` from User Role.
  3. Fill Employee Name with `Maria Lopez`, wait for and select the exact `Maria Lopez` autocomplete option.
  4. Select `Enabled` from Status and click Search.
- **Assertions:** Results update to one record; the matching row displays `mlopez`, `ESS`, `Maria Lopez`, and `Enabled`.
- **Parallelization:** Independent, read-only scenario.

### ADM-04: Reset System Users filters to defaults

- **Source:** `Scenario: Reset System Users filter fields back to default states`.
- **Preconditions / fresh state:** Logged into Admin User Management with filters available.
- **Steps:**
  1. Set Username `Admin`, User Role `Admin`, Employee Name `hola Paiva904` (select the actual autocomplete suggestion), and Status `Enabled`.
  2. Click Reset.
- **Assertions:** Username and Employee Name inputs are empty; Employee Name placeholder is restored to `Type for hints...`; User Role and Status both show `-- Select --`; unfiltered results return.
- **Live verification:** Reset restored all four default filter values and the initial 11-record result set.
- **Parallelization:** Independent; it only resets the current form.

## Blockers & Requirement Sync Notes

1. **Username label accessibility:** The visible `Username` label has no associated `for` target, and its textbox has no accessible name or placeholder. `getByLabel('Username')` is not currently supported by the live DOM. Scope the textbox using its field-group label, or fix the application markup to associate the label and input.
2. **Custom dropdown accessibility:** User Role and Status are custom controls, not native selects or accessible comboboxes. Their opened choices are exposed as `option` roles and were selectable by exact option name; the closed triggers require scoping by their visible field labels.
3. **Autocomplete text mismatch:** The Gherkin's first Employee Name value is `hola Paiva904`, but the suggestion is `hola Afonso Paiva904`; the table row shows `hola Paiva904`. Confirm which exact label should be asserted in the autocomplete and result row.
4. **Account/data presence:** The public demo currently contains both example records. Because the account is shared and the dataset is not controlled by this repository, confirm the records remain present before making them hard acceptance dependencies.
5. **No negative cases specified:** The requirement does not specify empty results, partial usernames, disabled users, unsupported employee names, or combining conflicting filters. These remain out of scope unless added to Gherkin.
