# OrangeHRM Navigation - Playwright TypeScript Test Plan

## Environment & Scope

- **Target URL / base URL:** `https://opensource-demo.orangehrmlive.com/` (`baseURL` is currently configured in `playwright.config.ts`).
- **Gherkin source:** [`requirements/requirement_navigation.md`](../requirements/requirement_navigation.md).
- **Live application:** OrangeHRM OS 5.9 public demo.
- **Authentication strategy:** Use protected `ORANGEHRM_USERNAME` and `ORANGEHRM_PASSWORD` environment variables for the intended account. The public demo fallback verified during live exploration is `Admin` / `admin123`, but it did not match the Gherkin profile or leave data.
- **Storage state:** Not recommended for these scenarios initially. Each test should perform login in a fresh Playwright context so navigation, reload, and logout behavior remain independent and parallel-safe.
- **Browser scope:** Existing Playwright configuration runs Chromium, Firefox, and WebKit. The navigation scenarios may run in each project once account stability across projects is confirmed.
- **Out of scope:** Record creation/modification, module business actions, mobile viewports, visual/pixel testing, and non-navigation login validation.

## Target TypeScript Architecture

Existing repository structure:
- `playwright.config.ts` has `baseURL` set to the OrangeHRM URL.
- `tests/` contains `example.spec.ts` and an existing `navigation.spec.ts`.
- `pages/` contains `BasePage.ts`, `LoginPage.ts`, and `DashboardPage.ts`.
- `specs/` contains this plan.

Recommended files for this feature:
- Keep login behavior in `pages/LoginPage.ts`.
- Keep sidebar, card, profile, and Quick Launch behavior in `pages/DashboardPage.ts`.
- Keep shared URL and navigation helpers in `pages/BasePage.ts`.
- Generate or maintain tests in `tests/navigation.spec.ts` only in a later generation phase.
- Recommended environment keys: `ORANGEHRM_USERNAME`, `ORANGEHRM_PASSWORD`, optionally `ORANGEHRM_PROFILE_NAME`.
- Do not commit credentials or test secrets.

## Locator & Component Inventory

All locators below were live-verified or directly derived from the live accessibility tree. Exact names and route suffixes should be rechecked if the public demo changes.

| UI element | Verified Playwright locator strategy | Target page object |
|---|---|---|
| Username input | `page.getByPlaceholder('Username')` | `LoginPage` |
| Password input | `page.getByPlaceholder('Password')` | `LoginPage` |
| Login button | `page.getByRole('button', { name: 'Login', exact: true })` | `LoginPage` |
| Invalid credentials alert | `page.getByRole('alert')`, text `Invalid credentials` | `LoginPage` |
| Sidepanel | `page.getByRole('navigation', { name: 'Sidepanel' })` | `BasePage` |
| Sidebar Search | `page.getByRole('textbox', { name: 'Search' })`; fallback `page.getByPlaceholder('Search')` | `BasePage` |
| Leave sidebar link | `page.getByRole('navigation', { name: 'Sidepanel' }).getByRole('link', { name: 'Leave', exact: true })` | `BasePage` |
| Time sidebar link | `getByRole('link', { name: 'Time', exact: true })`, scoped to Sidepanel | `BasePage` |
| My Info sidebar link | `getByRole('link', { name: 'My Info', exact: true })`, scoped to Sidepanel | `BasePage` |
| Performance sidebar link | `getByRole('link', { name: 'Performance', exact: true })`, scoped to Sidepanel | `BasePage` |
| Directory sidebar link | `getByRole('link', { name: 'Directory', exact: true })`, scoped to Sidepanel | `BasePage` |
| Claim sidebar link | `getByRole('link', { name: 'Claim', exact: true })`, scoped to Sidepanel | `BasePage` |
| Buzz sidebar link | `getByRole('link', { name: 'Buzz', exact: true })`, scoped to Sidepanel | `BasePage` |
| Dashboard sidebar link | `getByRole('link', { name: 'Dashboard', exact: true })`, scoped to Sidepanel | `BasePage` |
| Sidebar toggle | Existing live control: `page.locator('button.oxd-main-menu-button')`; it has no accessible name in the live accessibility tree | `BasePage` |
| Dashboard heading | `page.getByRole('heading', { name: 'Dashboard', exact: true })` | `DashboardPage` |
| Quick Launch card | `page.locator('.orangehrm-dashboard-widget').filter({ hasText: 'Quick Launch' })` | `DashboardPage` |
| Apply Leave shortcut | `quickLaunchCard.getByRole('button', { name: 'Apply Leave', exact: true })` | `DashboardPage` |
| My Leave shortcut | `quickLaunchCard.getByRole('button', { name: 'My Leave', exact: true })` | `DashboardPage` |
| My Timesheet shortcut | `quickLaunchCard.getByRole('button', { name: 'My Timesheet', exact: true })` | `DashboardPage` |
| Employees on Leave Today card | Live sheet: `page.locator('.oxd-sheet.orangehrm-dashboard-widget.emp-leave-chart')` | `DashboardPage` |
| Profile dropdown trigger | `page.locator('.oxd-userdropdown-tab')`; live text currently varies in the public demo | `DashboardPage` |
| Logout menu item | `page.getByRole('menuitem', { name: 'Logout', exact: true })` | `DashboardPage` |

Live card text names verified: `Time at Work`, `My Actions`, `Quick Launch`, `Buzz Latest Posts`, `Employees on Leave Today`, `Employee Distribution by Sub Unit`, and `Employee Distribution by Location`.

## Independent Test Scenarios (Gherkin-Mapped)

Every scenario starts with a fresh browser context and login. The intended Gherkin account is the precondition, but the live public demo currently rejects it.

### NAV-01: Filter primary navigation items using the sidebar Search input

- **Preconditions:** Logged into Dashboard; Sidepanel expanded.
- **Steps:** Fill Search with `Leave`; verify only the Leave item is visible; clear Search.
- **Assertions:** The live menu count becomes `1` with `Leave` visible. Clearing restores `Admin`, `PIM`, `Leave`, `Time`, `Recruitment`, `My Info`, `Performance`, `Dashboard`, `Directory`, `Maintenance`, `Claim`, and `Buzz`.
- **Fresh-start requirement:** Independent.

### NAV-02: Navigate to each primary module from the left navigation rail

- **Preconditions:** Logged into Dashboard; Sidepanel expanded.
- **Steps and independent examples:**

| Scenario | Link | Required URL prefix | Live route observed |
|---|---|---|---|
| NAV-02A Leave | `Leave` | `/web/index.php/leave` | `/web/index.php/leave/viewLeaveModule` |
| NAV-02B Time | `Time` | `/web/index.php/time` | `/web/index.php/time/viewTimeModule` |
| NAV-02C My Info | `My Info` | `/web/index.php/pim` | `/web/index.php/pim/viewMyDetails` |
| NAV-02D Performance | `Performance` | `/web/index.php/performance` | `/web/index.php/performance/viewPerformanceModule` |
| NAV-02E Directory | `Directory` | `/web/index.php/directory` | `/web/index.php/directory/viewDirectory` |
| NAV-02F Claim | `Claim` | `/web/index.php/claim` | `/web/index.php/claim/viewClaimModule` |
| NAV-02G Buzz | `Buzz` | `/web/index.php/buzz` | `/web/index.php/buzz/viewBuzz` |

- **Assertions:** URL contains the Gherkin prefix and the main layout is visible. Track document/API responses and fail only on 5xx responses if that scope is agreed.
- **Fresh-start requirement:** Each module is a separate test/data row.

### NAV-03: Return to Dashboard from a secondary module

- **Preconditions:** Navigate to `/web/index.php/leave/viewLeaveModule`.
- **Steps:** Click `Dashboard` in Sidepanel.
- **Assertions:** URL ends with `/web/index.php/dashboard/index`; Dashboard link has the live `active` class; `Employees on Leave Today` card is visible.
- **Gherkin fixture assertion:** When the correct `QAEngineer123` account fixture is available, assert `Tony Stark` and `04027992` in the card. Do not assert it against the public demo fallback.
- **Fresh-start requirement:** Independent.

### NAV-04: Trigger Apply Leave Quick Launch

- **Preconditions:** Dashboard and Quick Launch card visible.
- **Steps:** Click `Apply Leave`.
- **Assertions:** URL contains `/web/index.php/leave`; live final route `/web/index.php/leave/applyLeave`; main layout/workflow is visible.

### NAV-05: Trigger My Leave Quick Launch

- **Preconditions:** Dashboard and Quick Launch card visible.
- **Steps:** Click `My Leave`.
- **Assertions:** URL contains `/web/index.php/leave`; live final route `/web/index.php/leave/viewMyLeaveList`; Leave-list workflow is visible.

### NAV-06: Trigger My Timesheet Quick Launch

- **Preconditions:** Dashboard and Quick Launch card visible.
- **Steps:** Click `My Timesheet`.
- **Assertions:** URL contains `/web/index.php/time`; live final route `/web/index.php/time/viewMyTimesheet`; timesheet workflow is visible.

### NAV-07: Toggle sidebar collapse and expansion

- **Preconditions:** Dashboard visible with full sidebar.
- **Steps:** Click `button.oxd-main-menu-button`, verify collapsed state and layout, then click the same toggle.
- **Assertions:** Sidebar remains separate from the top header; cards remain visible and `scrollWidth <= clientWidth` for sampled dashboard widgets; full sidebar items return.
- **Live note:** The toggle has no accessible name in the live accessibility tree, so CSS/class-backed fallback is required unless accessibility is improved.

### NAV-08: Preserve reload state and guard post-logout Dashboard access

- **Preconditions:** Fresh authenticated context.
- **Steps:** Reload Dashboard; verify URL and configured profile name; open profile dropdown and click Logout; verify login page; navigate directly to `/web/index.php/dashboard/index`.
- **Assertions:** URL remains `/web/index.php/dashboard/index` after reload. Logout returns `/web/index.php/auth/login`. Direct Dashboard navigation redirects to `/web/index.php/auth/login` and no Dashboard heading/cards remain visible.
- **Gherkin profile assertion:** Use `ORANGEHRM_PROFILE_NAME` only with the intended account; public-demo fallback profile names varied and must not be hardcoded.

## Blockers & Requirement Sync Notes

1. **Credential mismatch:** Live login with `QAEngineer123` / `Test123` returned `Invalid credentials`. The public demo login screen advertises `Admin` / `admin123`, which is usable for live verification.
2. **Profile mismatch:** The Gherkin requires `QAFirstName QALastName9438163`. Live public-demo sessions showed `manda user` and `Archi Aldebaran`, with different profiles across sessions. Do not treat these names as stable fixtures.
3. **Employee-data mismatch:** The Gherkin requires `Tony Stark` and employee ID `04027992` in `Employees on Leave Today`. The live public demo returned no stable matching employee record during exploration.
4. **Route suffix confirmation:** The Gherkin specifies URL prefixes; live navigation resolved to the suffixes listed in NAV-02 and NAV-04 through NAV-06. Assertions should prefer the Gherkin prefixes unless exact route suffixes are product requirements.
5. **Sidebar toggle accessibility:** The live collapse control is icon-based and lacks an accessible name/ARIA state. Add an app-level accessible label or keep a DOM/class fallback as an explicit test limitation.
6. **Missing negative/edge cases:** The Gherkin defines no login-invalid, no-search-match, or browser-back edge scenarios beyond direct post-logout navigation. Browser Back behavior is not confirmed by the supplied steps and should be added only after product confirmation.
7. **Environment-dependent parallelism:** The public demo can expose shared employee/profile state. Run with isolated contexts, and confirm account stability before enabling fully parallel coverage across Chromium, Firefox, and WebKit.
