@regression
Feature: Operations work queue
  Submitted insurance cases need explicit ownership, urgency and durable collaboration notes so staff can meet service targets.

  @api @daily @operations
  Scenario: An underwriter can reopen an assigned urgent case and see its note
    Given a submitted synthetic application exists for case management
    And the isolated administrator is signed in through the API
    And an underwriter staff account is ready
    When the administrator routes the case urgently to the underwriter
    And the underwriter adds a synthetic case note
    Then the case detail retains the routing and note
    And the underwriter work queue filter returns the case
    And case routing and notes stay private from the submitting agent

  @api @daily @operations
  Scenario: Case routing enforces roles, assignees, dates and optimistic concurrency
    Given a submitted synthetic application exists for case management
    And the isolated administrator is signed in through the API
    And an underwriter staff account is ready
    When the agent attempts to route the operations case
    Then case routing is forbidden with HTTP 403
    When the administrator uses an unknown assignee
    Then case routing is rejected with HTTP 422
    When the administrator uses a past due date
    Then case routing is rejected with HTTP 422
    When the administrator saves a current case revision and replays the stale revision
    Then the stale case change returns HTTP 409

  @ui @hybrid @daily @operations
  Scenario: Operations routing and notes survive a browser reload
    Given a submitted synthetic application exists for case management
    When the isolated administrator opens the portal work queue
    And the administrator routes the case to themselves and adds a note
    And the administrator reloads and reopens the operations case
    Then the urgent routing and browser note are still visible
