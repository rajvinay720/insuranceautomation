@ui @agent @regression
Feature: Agent Specification
  @smoke
  Scenario: A new agent registers and opens the application workspace
    Given a new agent opens the registration page
    When the agent creates an account in the portal
    Then the sign-in screen shows the registered email
    When the agent signs in through the portal
    Then the new annuity application workspace is available


  @smoke @hybrid
  Scenario: An agent creates and submits a fixed deferred annuity
    Given an agent account is prepared using the API
    When the prepared agent logs in using the portal
    And the agent enters the advisor, product, state and ownership
    And the agent enters a primary beneficiary share of 100 percent
    And the agent enters funding and reviews the application
    And the agent submits the reviewed application
    Then the portal receipt and submitted table show the same policy reference

  @hybrid
  Scenario: An agent corrects a beneficiary allocation before submitting
    Given an agent account is prepared using the API
    When the prepared agent logs in using the portal
    And the agent enters the advisor, product, state and ownership
    And the agent enters a primary beneficiary share of 50 percent
    Then the application blocks progress until primary shares total 100 percent
    When the agent enters a primary beneficiary share of 100 percent
    And the agent enters funding and reviews the application
    And the agent submits the reviewed application
    Then the portal receipt and submitted table show the same policy reference

  @hybrid
  Scenario: An agent resumes a saved draft and submits it
    Given an agent account is prepared using the API
    When the prepared agent logs in using the portal
    And the agent enters the advisor, product, state and ownership
    And the agent saves and resumes the application draft
    Then the application returns to the beneficiary step
    When the agent enters a primary beneficiary share of 100 percent
    And the agent enters funding and reviews the application
    And the agent submits the reviewed application
    Then the portal receipt and submitted table show the same policy reference
