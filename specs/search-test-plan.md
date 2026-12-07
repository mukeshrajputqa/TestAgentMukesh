# OrangeHRM Left Navigation Menu Search - Playwright TypeScript Test Plan

## Environment and scope

- **Target URL / base URL:** `https://opensource-demo.orangehrmlive.com/`
- **Gherkin source:** [`requirements/requirement_search.md`](../requirements/requirement_search.md)
- **Live application:** OrangeHRM OS 5.9.1 public demo
- **Authentication:** Use `ORANGEHRM_USERNAME` and `ORANGEHRM_PASSWORD` from protected environment/CI variables. The public demo login page advertises `Admin` / `admin123`; live verification used that working account.
- **Execution:** Fresh browser context and clean login for every scenario or outline example. Reuse `LoginPage.loginAndWaitForLanding(...)`, `BasePage.logoutAndWaitForLogin(...)`, and the existing serial configuration.
- **Browser scope:** Chromium, Firefox, and WebKit can be retained in the config, but verify public-demo stability before expanding a feature suite.
- **Out of scope:** Modifying modules, creating records, visual/pixel comparisons, or mobile-specific layout.

## Repository mapping

- `playwright.config.ts`: already uses `fullyParallel: false`, `workers: 1`, and environment-based base URL.
- `pages/BasePage.ts`: reused for login-state helpers, Sidepanel access, Search, navigation links, and logout.
- `pages/LoginPage.ts`: reused for synchronized login and Dashboard landing.
- `pages/DashboardPage.ts`: reused for Dashboard landmarks and profile.
- Recommended feature POM: `pages/SidebarSearchPage.ts`
- Recommended typed fixture: extend `fixtures/testFixtures.ts` with `sidebarSearchPage`.
- Recommended spec: `tests/search.spec.ts`
- No `.spec.ts` file is created by this planning phase.

## Live locator inventory

All locators below are live-verified or directly scoped to the live Sidepanel.

| UI element | Live Playwright locator | Notes |
|---|---|---|
| Sidepanel | `page.getByRole('navigation', { name: 'Sidepanel', exact: true })` | Single navigation landmark |
| Primary menu list | `sidepanel.getByRole('list')` | Contains the 12 primary module links |
| Sidebar Search | `sidepanel.getByRole('textbox', { name: 'Search', exact: true })` | Live accessible name is `Search` |
| Admin link | `primaryMenu.getByRole('link', { name: 'Admin', exact: true })` | Final live route `/admin/viewAdminModule` |
| PIM link | `primaryMenu.getByRole('link', { name: 'PIM', exact: true })` | `/pim/viewPimModule` |
| Leave link | `primaryMenu.getByRole('link', { name: 'Leave', exact: true })` | Live route click `/leave/viewLeaveList` or `/leave/viewLeaveModule` by menu href |
| Time link | `primaryMenu.getByRole('link', { name: 'Time', exact: true })` | `/time/viewTimeModule` |
| Recruitment link | `primaryMenu.getByRole('link', { name: 'Recruitment', exact: true })` | `/recruitment/viewRecruitmentModule` |
| My Info link | `primaryMenu.getByRole('link', { name: 'My Info', exact: true })` | `/pim/viewMyDetails` |
| Performance link | `primaryMenu.getByRole('link', { name: 'Performance', exact: true })` | `/performance/viewPerformanceModule` |
| Dashboard link | `primaryMenu.getByRole('link', { name: 'Dashboard', exact: true })` | `/dashboard/index` |
| Directory link | `primaryMenu.getByRole('link', { name: 'Directory', exact: true })` | `/directory/viewDirectory` |
| Maintenance link | `primaryMenu.getByRole('link', { name: 'Maintenance', exact: true })` | `/maintenance/viewMaintenanceModule` |
| Claim link | `primaryMenu.getByRole('link', { name: 'Claim', exact: true })` | `/claim/viewClaimModule` |
| Buzz link | `primaryMenu.getByRole('link', { name: 'Buzz', exact: true })` | `/buzz/viewBuzz` |

The live default menu list, in order, was:
`Admin`, `PIM`, `Leave`, `Time`, `Recruitment`, `My Info`, `Performance`, `Dashboard`, `Directory`, `Maintenance`, `Claim`, `Buzz`.

## Shared setup

For every test:

1. Start in a fresh browser context.
2. Open `/web/index.php/auth/login`.
3. Call `loginAndWaitForLanding(...)` with environment credentials.
4. Wait for `/web/index.php/dashboard/index`, the Sidepanel, and the `Dashboard` heading.
5. Verify the left Search textbox is visible.
6. Perform scenario actions.
7. Call `logoutAndWaitForLogin(profileName)` and wait for both `/web/index.php/auth/login` and the username/password fields.

Do not use `waitForTimeout`. Use fill/clear, click, response waits, URL waits, and visible/count assertions.

## Independent test scenarios

### SRCH-01: Search for each primary module

- **Gherkin:** `Scenario Outline: Search for each module in left navigation menu order`
- **Examples:** Admin, PIM, Leave, Time, Recruitment, My Info, Performance, Dashboard, Directory, Maintenance, Claim, Buzz.
- **Steps:** For each example, fill the exact module name into Search.
- **Assertions:** Exactly one primary menu link is visible and it has the exact example name. Every other link is hidden.
- **Live check:** Leave produced exactly one visible item named `Leave`.
- **Implementation shape:** Independent test/data row for each module.

### SRCH-02: Partial, case-insensitive search

- **Gherkin:** Enter `per`.
- **Steps:** Fill Search with `per`.
- **Assertions:** Exactly `Performance` is visible; all unrelated primary menu links are hidden.
- **Live check:** Verified `per` returns only `Performance`.

### SRCH-03: Mixed case and multi-word module name

- **Gherkin:** Enter `mY iNfO`.
- **Steps:** Fill Search with `mY iNfO`.
- **Assertions:** Exactly `My Info` is visible and every unrelated item is hidden.
- **Live check:** Verified `mY iNfO` returns only `My Info`.

### SRCH-04: No-match keyword

- **Gherkin:** Enter `XYZ123`.
- **Steps:** Fill Search with `XYZ123`.
- **Assertions:** Zero primary menu links are visible.
- **Live check:** Verified.

### SRCH-05: Clear Search and restore all items

- **Gherkin:** Enter `Admin`, then clear Search.
- **Steps:** Fill `Admin`, confirm filtering, clear with `clear()`.
- **Assertions:** The full 12-item default menu list is visible in the live order.
- **Live check:** Clearing after a filter restored all 12 items.

### SRCH-06: Navigate to a filtered result with click

- **Gherkin:** Enter `Leave`, click `Leave`.
- **Steps:** Fill Search with `Leave`; click the exact Leave link.
- **Assertions:** Browser leaves Dashboard and URL contains `/web/index.php/leave`; live route during verification was `/web/index.php/leave/viewLeaveList`.
- **Live check:** Verified.

### SRCH-07: Navigate to a filtered result with Enter

- **Gherkin:** Enter `Leave`, press Enter in Search.
- **Steps:** Fill Search with `Leave`, keep Search focused, press `Enter`.
- **Requirement expectation:** Redirect to Leave module.
- **Live result:** Enter did not navigate; the URL remained `/web/index.php/dashboard/index`.
- **Test-plan status:** Do not mark passing against live behavior. Generate a failing requirement-sync scenario unless product accepts this keyboard behavior; the Gherkin asks for a pass.
- **Candidate future implementation:** `await search.fill('Leave'); await search.press('Enter')`, then assert Leave-route URL.

### SRCH-08: Leading/trailing whitespace

- **Gherkin outline:** `  Admin`, `Admin  `, `  PIM  `.
- **Steps:** Fill each exact search string.
- **Assertions:** Gherkin expects matching module.
- **Live result:** All three strings showed zero visible menu items. The app does not trim surrounding whitespace.
- **Test-plan status:** Capture as live mismatch/requirement-sync cases rather than passing against current behavior.

### SRCH-09: Special and script-like strings

- **Gherkin outline:** `@#$%`, `<script>alert(1)</script>`, `' OR '1'='1`.
- **Steps:** Fill each exact string.
- **Assertions:** Zero primary menu links.
- **Live check:** All three produced zero visible items and no script execution was observed.

### SRCH-10: Very long no-match string

- **Gherkin:** `AdministrationModuleNameThatDoesNotExistInOrangeHRMNavigationSidebar1234567890`.
- **Steps:** Fill the full 78-character string.
- **Assertions:** Zero primary menu links.
- **Live check:** Verified no visible menu item.

## Strict locator rules

- Prefer `getByRole('textbox', { name: 'Search', exact: true })`.
- Scope every menu link to `primaryMenu.getByRole('link', { name, exact: true })`.
- Use `getByRole('heading', { name: 'Dashboard', exact: true })` for landing verification.
- Use `getByRole('menuitem', { name: 'Logout', exact: true })` for logout.
- Do not use XPath, dynamic CSS classes, or arbitrary sleeps.
- Avoid global `getByText('Leave')` because cards/other UI may repeat module names.
- Container scope and exact names make strict single-match assertions.

## Response and UI synchronization

- Login: await the `POST /web/index.php/auth/validate` response, then Dashboard URL and Sidepanel/Dashboard heading.
- Filter operations: no navigation response occurs; await stable UI by asserting locator count and visibility.
- Filtered Leave click: await the Leave document/navigation GET response or URL transition before content assertions.
- Enter navigation: because live Enter does not navigate, it should be an explicit failing requirement-sync scenario until behavior is fixed.
- Logout: await the `/auth/logout` GET and login redirect, then username/password visibility.

## Live discrepancies and blockers

1. **Profile mismatch:** Gherkin says `manda user`; live sessions can show other profile names such as `John Doe`. Tests must use the live profile name discovered after login or an environment override, never require `manda user` for public-demo fallback.
2. **Whitespace mismatch:** Gherkin expects trimmed Admin/PIM matches. Live app does not trim leading/trailing whitespace; all three examples show no items.
3. **Enter mismatch:** Gherkin expects Enter to navigate. Live app leaves the Dashboard unchanged.
4. **Special-character handling:** Live app safely produced no menu matches for all three invalid inputs.
5. **No-match and long input:** Live app produces zero menu items.
6. **Mixed case and partial:** Live app is case-insensitive and substring-friendly for `per` and `mY iNfO`.
7. **Module count:** Live default Sidepanel contains 12 primary links, excluding the brand banner and search control.
8. **Leave route:** Clicked Leave resolved to `/web/index.php/leave/viewLeaveList` in current verification, while requirement only states a Leave module page.
9. **Data/account stability:** Public demo data and profile labels can vary. Require an authorized environment account for profile/Gherkin identity assertions.

