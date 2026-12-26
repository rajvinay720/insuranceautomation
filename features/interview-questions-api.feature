@api @interview @regression
Feature: Interview Questions API
  @smoke @q001 @q005 @q032 @q033
  Scenario: The public plan catalog follows its HTTP and JSON contract
    When the client requests the insurance plan catalog
    Then the catalog satisfies the plan response contract

  @smoke @q015 @q029
  Scenario: The estimate returns the correct premium breakdown
    When the client requests a Standard Plan estimate with the accident rider
    Then the API returns a 208 dollar monthly total with its component prices

  @q028 @q088 @q115
  Scenario Outline: Unsupported plan and rider combinations are rejected
    When the client estimates plan <plan> with rider IDs "<riders>"
    Then the estimate request returns status 400

    Examples:
      | plan | riders            |
      | 999  | accident          |
      | 1    | waiver            |
      | 2    | accident,accident |

  @practical @q005 @q015 @q029
  Scenario: Validation returns HTTP 200 with business rejection details
    Given a new agent is registered through the API
    And the agent has signed in through the API
    When the agent validates a policy with only 50 percent allocated
    Then HTTP 200 carries a rejected application decision

  @practical @q003 @q004 @q009 @q012 @q019 @q097
  Scenario: A draft can be read, patched, replaced and deleted
    Given a new agent is registered through the API
    And the agent has signed in through the API
    And the agent creates a draft and captures its location
    When the agent updates only the draft note
    Then GET shows the new note with the original funding amount
    When the agent replaces the draft with an updated application
    Then GET shows the replacement funding and clears the previous note
    When the agent deletes the draft twice
    Then GET for the deleted draft returns HTTP 404

  @practical @q011 @q025
  Scenario: Signing in is required to list applications
    When the client requests the application listing without signing in
    Then the API returns HTTP 401

  @practical @q011 @q026
  Scenario: An authenticated agent cannot list admin policies
    Given a new agent is registered through the API
    And the agent has signed in through the API
    When the signed-in agent requests the admin policy list
    Then the API returns HTTP 403

  @practical @q013 @q024 @q100
  Scenario: Reusing a key with a different application returns HTTP 409
    Given a new agent is registered through the API
    And the agent has signed in through the API
    When the agent reuses a submission key for different funding
    Then the API returns HTTP 409
    And the original application remains the only submitted record

  @q034 @q069 @q140 @q142
  Rule: A signed-in agent can paginate their applications
    Background:
      Given a new agent is registered through the API
      And the agent has signed in through the API

    Scenario: A new agent has one empty page
      When the client requests application page 1
      Then the empty page has no next page

    Scenario: An invalid page number is rejected
      When the client requests application page 0
      Then the page number is rejected
