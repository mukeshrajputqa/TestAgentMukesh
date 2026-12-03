Feature: Left Navigation Menu Search
  As an authenticated user on the OrangeHRM Dashboard
  I want to filter the navigation menu using the Search input
  So that I can quickly find and access specific modules

  Background:
    Given I am logged into OrangeHRM as "manda user"
    And I am on the Dashboard page

  Scenario Outline: Search for each module in left navigation menu order
    When I enter "<module>" into the sidebar "Search" field
    Then only the "<module>" menu item should be visible in the sidebar
    And all other navigation menu items should be hidden

    Examples:
      | module      |
      | Admin       |
      | PIM         |
      | Leave       |
      | Time        |
      | Recruitment |
      | My Info     |
      | Performance |
      | Dashboard   |
      | Directory   |
      | Maintenance |
      | Claim       |
      | Buzz        |

  Scenario: Search with a partial and case-insensitive keyword
    When I enter "per" into the sidebar "Search" field
    Then the "Performance" menu item should be visible in the sidebar
    And unrelated menu items should not be displayed

  Scenario: Search with a keyword that matches no menu items
    When I enter "XYZ123" into the sidebar "Search" field
    Then no menu items should be displayed in the sidebar navigation list

  Scenario: Clear the search input to restore all menu items
    Given I have entered "Admin" into the sidebar "Search" field
    When I clear the text from the sidebar "Search" field
    Then all default navigation menu items ("Admin", "PIM", "Leave", "Time", "Recruitment", "My Info", "Performance", "Dashboard", "Directory", "Maintenance", "Claim", "Buzz") should be visible again

  Scenario: Navigate to a module from filtered search results
    When I enter "Leave" into the sidebar "Search" field
    And I click on the "Leave" menu item
    Then I should be redirected to the Leave module page