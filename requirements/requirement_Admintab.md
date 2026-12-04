Feature: Admin Tab Navigation and System Users Filter Fields
  As an authenticated user on OrangeHRM
  I want to navigate to the Admin tab and verify the System Users filter fields
  So that I can accurately inspect and filter system user accounts

  Background:
    Given I am logged into OrangeHRM as an authenticated user
    And the left navigation menu is visible

  Scenario: Navigate to the Admin tab and display System Users filter fields
    When I click on the "Admin" tab in the left navigation menu
    Then I should be on the Admin User Management page
    And the "System Users" section should be visible
    And the "Username" input field should be visible and enabled
    And the "User Role" dropdown should be visible with default value "-- Select --"
    And the "Employee Name" input field should be visible with placeholder "Type for hints..."
    And the "Status" dropdown should be visible with default value "-- Select --"
    And the "Reset" and "Search" buttons should be visible

  Scenario Outline: Enter values into System Users filter fields and run a search
    Given I am on the Admin User Management page
    When I enter "<username>" into the "Username" field
    And I select "<user_role>" from the "User Role" dropdown
    And I enter "<employee_name>" into the "Employee Name" field
    And I select "<status>" from the "Status" dropdown
    And I click the "Search" button
    Then the System Users results table should update for the applied filter criteria

    Examples:
      | username | user_role | employee_name | status  |
      | Admin    | Admin     | hola Paiva904 | Enabled |
      | mlopez   | ESS       | Maria Lopez   | Enabled |

  Scenario: Reset System Users filter fields back to default states
    Given I am on the Admin User Management page
    And I have entered "Admin" into the "Username" field
    And I have selected "Admin" from the "User Role" dropdown
    And I have entered "hola Paiva904" into the "Employee Name" field
    And I have selected "Enabled" from the "Status" dropdown
    When I click the "Reset" button
    Then the "Username" field should be empty
    And the "User Role" dropdown should reset to "-- Select --"
    And the "Employee Name" field should be empty with placeholder "Type for hints..."
    And the "Status" dropdown should reset to "-- Select --"