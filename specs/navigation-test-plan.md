# OrangeHRM Navigation - Playwright Test Plan

## Application Overview

Test authenticated navigation on the OrangeHRM OS 5.9 public demo. Live exploration confirmed the login page, sidebar filtering, module and Quick Launch routes, dashboard control semantics, layout behavior, and post-logout redirect. The Gherkin's QAEngineer123 credentials fail on the demo, so authenticated page observations were made using the demo credentials displayed on the login screen; that user and dashboard data do not match the Gherkin identity/data requirements. All cases must start in isolated fresh contexts and attempt the required test credentials through protected configuration.

## Repository and TypeScript test architecture

- `specs/` existed and was empty before this plan.
- `tests/` contains `example.spec.ts`, an unrelated Playwright sample against playwright.dev.
- `playwright.config.ts` targets `tests/`, runs tests in parallel, and configures Chromium, Firefox, and WebKit; it does not currently set `baseURL`.
- `package.json` already includes `@playwright/test`.
- No OrangeHRM-specific page objects or shared fixtures were found.
- **Recommended spec:** `tests/navigation.spec.ts` (not created in this planning phase).
- No `pages/` folder exists; add `pages/OrangeHRMPage.ts` only if the eventual tests need reusable page-level selectors/actions. Recommended layout: `tests/<feature>.spec.ts`, optional `pages/`, and `specs/<feature>-test-plan.md`.
- **Recommended setup:** A login fixture/helper reading username and password from protected environment/CI secrets. Each scenario and each outline example should use a new context and sign in independently; do not share authenticated storage state.
- Verify the demo account and test data are stable before enabling full parallel execution or all configured browser projects.

## Gherkin coverage and shared Background

The source contains one `Feature`, one `Background`, four standalone `Scenario` blocks, and two `Scenario Outline` blocks with seven primary-module examples and three Quick Launch examples. There are no `Rule` blocks.

For each independent case, open `https://opensource-demo.orangehrmlive.com/`, log in with the required test account, and assert the Dashboard route, required profile identity, and `Time at Work`, `My Actions`, `Quick Launch`, `Buzz Latest Posts`, and `Employees on Leave Today` cards before performing scenario actions. These setup assertions could not be satisfied with the demo credentials available during exploration; see the gaps below.

## Live exploration and locator guidance

The live login page has a `Login` heading and button. Username and password inputs have placeholders `Username` and `Password`, with DOM names `username` and `password`; they do not expose associated accessible labels in the observed DOM. Submitting the Gherkin credentials stayed on the login page and displayed the `Invalid credentials` alert.

After authenticating with the public demo credentials displayed on the login page, the observed UI had:

- A landmark `navigation "Sidepanel"` with actual links named `Leave`, `Time`, `My Info`, `Performance`, `Directory`, `Claim`, `Buzz`, and `Dashboard`. Dashboard was marked active in the observed DOM. The routes navigated to are recorded in the corresponding scenario assertions below; each route includes the required prefix but continues with a route-specific suffix.
- A sidebar search textbox with placeholder `Search`. Filling `Leave` left only the `Leave` nav item visible; clearing it restored all twelve menu items (including admin-only items).
- A sidebar toggle button with no accessible name (DOM class `oxd-main-menu-button`, role `none` in the observed DOM). Collapsing reduced the sidebar to about 83 CSS px; the header stayed full viewport width and the sampled dashboard cards retained equal scroll/client widths. Use a selector grounded in the observed DOM or improve the app's accessible name before relying on `getByRole`.
- Dashboard widget headings rendered as generic text containers, not semantic heading roles. The widget container has observed class `orangehrm-dashboard-widget`; scope card-text assertions to that container rather than assuming a heading role.
- Quick Launch buttons exposed accessible names `Apply Leave`, `My Leave`, and `My Timesheet`. Their observed routes are respectively `/web/index.php/leave/applyLeave`, `/web/index.php/leave/viewMyLeaveList`, and `/web/index.php/time/viewMyTimesheet`.
- A profile dropdown trigger rendered as a generic element (`.oxd-userdropdown-tab`), opening a menu with role `menu`; `Logout` is a `menuitem`.
- Logout returned to `/web/index.php/auth/login`; direct navigation afterward to `/web/index.php/dashboard/index` redirected back to login.

Preferred Playwright locators, where verified: `getByRole('link', { name: 'Leave', exact: true })` for sidebar links; `getByPlaceholder('Search')` for sidebar filtering; `getByRole('button', { name: 'Apply Leave' })` (and equivalent) for Quick Launch; `getByRole('menuitem', { name: 'Logout' })` for logout. Use actual accessible labels/roles where present and avoid ambiguous global text assertions.

The sidebar filter and all listed module and Quick Launch navigations were exercised on the live demo. Recent observed API responses were successful (200) or cached (304); this is exploratory evidence, not a complete guarantee that every request during every route returned non-5xx.

## Test Scenarios

### 1. Navigation and dashboard

**Seed:** None; start from a fresh browser context.

#### Happy path

#### 1.1. Filter primary navigation items using the sidebar search input

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh context: open https://opensource-demo.orangehrmlive.com/ and log in using the configured Gherkin account credentials; assert dashboard route and required dashboard cards.
    - expect: Dashboard URL ends with /web/index.php/dashboard/index
    - expect: Required profile and card data are present; if the test account cannot authenticate or fixture identity differs, surface this as a test environment/requirement mismatch
  2. Fill the sidebar input identified by placeholder Search with Leave.
    - expect: Only the Leave navigation item is visible
  3. Clear the Search input.
    - expect: All unfiltered primary navigation items return

#### 1.2. Navigate to Leave from the primary navigation

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh login using the Gherkin account; click the Sidepanel link named Leave.
    - expect: URL contains /web/index.php/leave; live observed final route is /web/index.php/leave/viewLeaveList
    - expect: Module screen renders without a 5xx response

#### 1.3. Navigate to Time from the primary navigation

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh login using the Gherkin account; click the Sidepanel link named Time.
    - expect: URL contains /web/index.php/time; live observed final route is /web/index.php/time/viewEmployeeTimesheet
    - expect: Module screen renders without a 5xx response

#### 1.4. Navigate to My Info from the primary navigation

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh login using the Gherkin account; click the Sidepanel link named My Info.
    - expect: URL contains /web/index.php/pim; live observed final route is /web/index.php/pim/viewPersonalDetails/empNumber/{employeeId}
    - expect: Module screen renders without a 5xx response

#### 1.5. Navigate to Performance from the primary navigation

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh login using the Gherkin account; click the Sidepanel link named Performance.
    - expect: URL contains /web/index.php/performance; live observed final route is /web/index.php/performance/searchEvaluatePerformanceReview
    - expect: Module screen renders without a 5xx response

#### 1.6. Navigate to Directory from the primary navigation

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh login using the Gherkin account; click the Sidepanel link named Directory.
    - expect: URL contains /web/index.php/directory; live observed final route is /web/index.php/directory/viewDirectory
    - expect: Module screen renders without a 5xx response

#### 1.7. Navigate to Claim from the primary navigation

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh login using the Gherkin account; click the Sidepanel link named Claim.
    - expect: URL contains /web/index.php/claim; live observed final route is /web/index.php/claim/viewAssignClaim
    - expect: Module screen renders without a 5xx response

#### 1.8. Navigate to Buzz from the primary navigation

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh login using the Gherkin account; click the Sidepanel link named Buzz.
    - expect: URL contains /web/index.php/buzz; live observed final route is /web/index.php/buzz/viewBuzz
    - expect: Module screen renders without a 5xx response

#### 1.9. Return to Dashboard from a secondary module

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh login; navigate to /web/index.php/leave/viewLeaveModule; click Sidepanel link Dashboard.
    - expect: URL ends with /web/index.php/dashboard/index
    - expect: Dashboard navigation item has active state
  2. Inspect Employees on Leave Today card for Tony Stark and ID 04027992.
    - expect: Both required record name and ID are shown

#### 1.10. Trigger Apply Leave Quick Launch

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh login; scope Quick Launch card and click button Apply Leave.
    - expect: URL contains /web/index.php/leave; live observed final route is /web/index.php/leave/applyLeave
    - expect: Corresponding application workflow screen renders

#### 1.11. Trigger My Leave Quick Launch

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh login; scope Quick Launch card and click button My Leave.
    - expect: URL contains /web/index.php/leave; live observed final route is /web/index.php/leave/viewMyLeaveList
    - expect: Corresponding application workflow screen renders

#### 1.12. Trigger My Timesheet Quick Launch

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh login; scope Quick Launch card and click button My Timesheet.
    - expect: URL contains /web/index.php/time; live observed final route is /web/index.php/time/viewMyTimesheet
    - expect: Corresponding application workflow screen renders

#### Edge and layout cases

#### 1.13. Toggle sidebar collapse and verify layout integrity

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh login; click the sidebar toggle (observed button has class oxd-main-menu-button and no accessible name).
    - expect: Sidebar collapses; header and dashboard cards remain visible and unclipped
    - expect: Live observation: collapsed sidebar width was about 83 CSS px; header remained full viewport width
  2. Click the same sidebar toggle to expand.
    - expect: Sidebar and full menu labels are restored

### 2. Session and authentication

**Seed:** None; start from a fresh browser context.

#### 2.1. Preserve session across reload and guard direct Dashboard access after logout

**File:** `tests/navigation.spec.ts`

**Steps:**
  1. Fresh login; reload Dashboard.
    - expect: URL remains /web/index.php/dashboard/index
    - expect: Profile identity remains the required QAFirstName QALastName9438163
  2. Open the profile dropdown and click menu item Logout.
    - expect: Application returns to /web/index.php/auth/login
  3. Navigate directly to https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index.
    - expect: Application redirects to login and authenticated dashboard data is absent

### Negative and validation coverage

The Gherkin specifies no negative-login, no-results search, or form-validation scenario. Do not treat these as required acceptance tests; resolve the open questions below before adding coverage.

## Requirement gaps and open questions

1. **Credentials do not authenticate:** `QAEngineer123` / `Test123` yielded `Invalid credentials`. The login page itself displayed public demo credentials, which were used only to inspect authenticated UI. Confirm the correct authorized test account and provide it through protected secrets; otherwise every scenario depending on the Background is blocked.
2. **Profile identity mismatch:** The public demo login used for inspection displayed profile `manda user`, not `QAFirstName QALastName9438163`.
3. **Dashboard fixture mismatch:** The live `Employees on Leave Today` card showed `hem ttn` with ID `7777`, not `Tony Stark` / `04027992`. Confirm test data stability and availability for the intended account.
4. **Route suffixes:** Gherkin checks route prefixes, while observed sidebar and Quick Launch actions resolved to the more specific paths documented in each test. Preserve the required prefix assertions; confirm suffixes are stable before asserting them exactly.
5. **Leave starting route:** The Dashboard-return scenario precondition uses `/web/index.php/leave/viewLeaveModule`; clicking the Leave menu in the live demo instead led to `/web/index.php/leave/viewLeaveList`. Confirm the directly requested starting route remains valid.
6. **5xx assertion scope:** Clarify whether “without 5xx errors” refers only to the main document/navigation response or also background API requests. The live route explorations rendered and observed API requests were 200/304, but no all-request 5xx guarantee was established.
7. **Sidebar toggle accessibility:** The observed control has no accessible name. Confirm whether the intended assertion can use a stable DOM locator, or whether the app should expose a descriptive name/expanded state.
8. **Sidebar filtering coverage:** Only the required `Leave` filter and clearing behavior were specified and exercised. No-match, case-sensitivity, and whitespace behavior are unspecified.
9. **Back navigation:** The requirement title mentions post-logout back navigation, but its steps specify direct URL navigation only. Confirm whether browser Back after logout is also in scope.
10. **Browser matrix:** The config includes Chromium, Firefox, and WebKit. Confirm support of the public app/account across all three before requiring the same suite in every project.

## Out of scope

No negative login validation, no-match filter behavior, module business workflows, record creation/modification, mobile layout, or pixel-based visual comparisons are required by the supplied Gherkin.
