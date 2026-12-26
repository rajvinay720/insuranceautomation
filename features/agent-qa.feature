@api @agent @regression
Feature: Agent QA
  @smoke
  Scenario: The API and database are ready
    When the client checks API readiness
    Then the API reports ready

  Scenario: A registered agent can sign in
    Given a new agent is registered through the API
    When the agent signs in through the API
    Then the API returns an agent session and a public profile

  Scenario: An invalid email is rejected
    When the client tries to register an agent with an invalid email
    Then the API rejects the registration with status 400

  Scenario: A registered email cannot be reused
    Given a new agent is registered through the API
    When the client registers the same agent again
    Then the API rejects the registration with status 400
    And the response says the email is already registered

  Scenario: Concurrent retries create one application
    Given a new agent is registered through the API
    And the agent has signed in through the API
    When the agent submits a valid application twice with the same request key
    Then both submission responses return the same application reference
    And the agent application list contains exactly that reference


  @smoke
  Scenario: A valid application is submitted and can be read back
    Given a new agent is registered through the API
    And the agent has signed in through the API
    When the agent submits a fixed deferred insurance application
    Then the API issues and stores a submitted application reference

  Scenario Outline: An invalid primary allocation cannot be submitted
    Given a new agent is registered through the API
    And the agent has signed in through the API
    When the agent submits an application with primary shares of <share> percent
    Then the API rejects the allocation and stores no submitted application

    Examples:
      | share |
      | 50    |
      | 99    |
