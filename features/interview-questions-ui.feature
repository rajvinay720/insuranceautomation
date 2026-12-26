@ui @interview @regression
Feature: Interview Questions UI
  @q118 @q159 @q176
  Scenario: Budget filtering and coverage sort update the visible catalog
    Given the customer opens the insurance catalog
    When the customer filters to a "200" budget and sorts by "coverage"
    Then the visible plans are in this order:
      | Standard Plan |
      | Basic Plan    |

  @smoke @q163 @q192
  Scenario: The displayed estimate matches the live API response
    Given the customer opens the insurance catalog
    When the customer requests a Standard Plan estimate with accident coverage
    Then the server and portal show a monthly estimate of 208 dollars

  @q190 @q191
  Scenario: A one-time catalog outage can be retried
    Given plan requests are stubbed to return a service error until retry
    And the customer opens the insurance catalog
    Then the portal reports that the catalog could not load
    When the customer retries the catalog request
    Then the Standard Plan loads from the real catalog

  @hybrid @q149 @q194
  Scenario: An agent provisioned through the API can use the portal
    Given an agent account is prepared using the API
    When the prepared agent logs in using the portal
    Then the new annuity application workspace is available

  @lab @q171 @q172 @q173 @q174 @q175
  Scenario: A synthetic policy document page demonstrates browser events
    Given the synthetic policy document lab is open
    Then the browser can open a receipt tab and inspect the policy iframe
    And the browser can upload and download sample files and confirm a dialog


  @practical @hybrid @q159 @q178 @q192 @q194
  Scenario: A completed annuity appears in the submitted applications table
    Given an agent account is prepared using the API
    When the prepared agent logs in using the portal
    And the agent completes and submits a fixed deferred annuity in the portal
    Then the portal receipt and submitted table show the same policy reference

  @daily @practical @hybrid
  Scenario: An agent can reopen a saved draft after reload and correct a beneficiary allocation
    Given an agent account is prepared using the API
    When the prepared agent logs in using the portal
    And the agent enters the advisor, product, state and ownership
    And the agent enters a primary beneficiary share of 50 percent
    Then the application blocks progress until primary shares total 100 percent
    When the agent saves the draft and signs back in after reload
    Then the reopened draft retains the beneficiary details
    When the agent enters a primary beneficiary share of 100 percent
    And the agent enters funding and reviews the application
    And the agent submits the reviewed application
    Then the portal receipt and submitted table show the same policy reference
