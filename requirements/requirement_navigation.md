Feature: OrangeHRM Navigation Requirements for QAEngineer123
  As an authenticated user (QAEngineer123) on OrangeHRM OS 5.9
  I want to navigate reliably across the dashboard, primary left-rail modules, quick-launch actions, and user menu
  So that session state, route transitions, and UI layout remain consistent and secure

  Background:
    Given the user is on the OrangeHRM login page at "https://opensource-demo.orangehrmlive.com/"
    When the user logs in with username "QAEngineer123" and password "Test123"
    Then the user should be redirected to "/web/index.php/dashboard/index"
    And the user profile header should display "QAFirstName QALastName9438163"
    And the dashboard should display the "Time at Work", "My Actions", "Quick Launch", "Buzz Latest Posts", and "Employees on Leave Today" cards

  Scenario: Filter primary navigation items using the sidebar search input
    When the user enters "Leave" into the left sidebar search input
    Then the primary navigation menu should display the "Leave" item
    When the user clears the left sidebar search input
    Then all primary navigation items should be visible again

  Scenario Outline: Navigate to primary modules from the left navigation rail
    When the user clicks "<module_name>" in the left navigation rail
    Then the browser URL should contain "<expected_url_path>"
    And the "<module_name>" view should render without 5xx errors

    Examples:
      | module_name | expected_url_path          |
      | Leave       | /web/index.php/leave       |
      | Time        | /web/index.php/time        |
      | My Info     | /web/index.php/pim         |
      | Performance | /web/index.php/performance |
      | Directory   | /web/index.php/directory   |
      | Claim       | /web/index.php/claim       |
      | Buzz        | /web/index.php/buzz        |

  Scenario: Return to Dashboard from a secondary module
    Given the user has navigated to "/web/index.php/leave/viewLeaveModule"
    When the user clicks "Dashboard" in the left navigation rail
    Then the browser URL should end with "/web/index.php/dashboard/index"
    And the "Dashboard" navigation item should appear active
    And the "Employees on Leave Today" card should show "Tony Stark" with ID "04027992"

  Scenario Outline: Trigger Quick Launch shortcuts from the Dashboard
    When the user clicks "<quick_launch_action>" under the "Quick Launch" card
    Then the browser URL should contain "<expected_url_path>"
    And the corresponding workflow screen should render

    Examples:
      | quick_launch_action | expected_url_path    |
      | Apply Leave         | /web/index.php/leave |
      | My Leave            | /web/index.php/leave |
      | My Timesheet        | /web/index.php/time  |

  Scenario: Toggle left sidebar collapse and verify layout integrity
    When the user clicks the sidebar collapse toggle button
    Then the left navigation rail should collapse cleanly without overlapping the top header bar
    And the dashboard cards should remain unclipped
    When the user clicks the sidebar expand toggle button
    Then the left navigation rail should restore full visibility

  Scenario: Preserve session across page reload and guard against post-logout back navigation
    When the user reloads the dashboard page
    Then the user should remain on "/web/index.php/dashboard/index" as "QAFirstName QALastName9438163"
    When the user opens the "QAFirstName QALastName9438163" profile dropdown and clicks "Logout"
    Then the user should be returned to the login page
    When the user attempts to navigate directly to "https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index"
    Then the application should redirect to the login page and not display authenticated dashboard data as expected