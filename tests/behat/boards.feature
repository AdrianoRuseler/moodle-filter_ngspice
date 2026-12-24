@filter @filter_ngspice @javascript
Feature: Simulate circuits in a page
  In order to learn how circuits work
  As a student
  I need to simulate circuits in Moodle pages

  Background:
    Given the "ngspice" filter is "on"
    And the following "courses" exist:
      | fullname | shortname |
      | Course 1 | C1        |
    And the following "users" exist:
      | username | firstname | lastname |
      | teacher1 | Teacher   | One      |
      | student1 | Student   | One      |
    And the following "course enrolments" exist:
      | user     | course | role           |
      | teacher1 | C1     | editingteacher |
      | student1 | C1     | student        |
    And the following "activities" exist:
      | activity | name    | course | contentformat | content                                                                                                                                                                                                                                         |
      | page     | Netlist | C1     | 1             | <pre class="ngspice-netlist">Divider<br>V1 in 0 12<br>R1 in out 1k<br>R2 out 0 2k<br>.op<br>.end</pre>                                                                                                                                          |
      | page     | Sim     | C1     | 1             | <pre class="ngspice-sim">part V V1 5 8 0 12<br>part GND - 5 12 0<br>part LABEL - 14 8 0 out<br>part R R1 9 6 0 1k<br>part R R2 14 10 1 2k<br>wire 5 10 5 12 h<br>wire 5 6 7 6 h<br>wire 11 6 14 8 h<br>wire 14 12 5 12 h<br>.op</pre>              |
      | page     | Draw    | C1     | 1             | <pre class="ngspice-draw">.op</pre>                                                                                                                                                                                                             |

  Scenario: A student simulates a netlist
    Given I am on the "Netlist" "page activity" page logged in as student1
    When I press "Run simulation"
    Then I should see "v(out)"
    And I should see "8 V"

  Scenario: A student can simulate on a simulation board, but not draw
    Given I am on the "Sim" "page activity" page logged in as student1
    When I press "Run simulation"
    Then I should see "8 V"
    And "Wire" "button" should not exist in the ".filter-ngspice-draw" "css_element"
    And "Delete" "button" should not exist in the ".filter-ngspice-draw" "css_element"
    And "Copy code for a Moodle page" "button" should not exist in the ".filter-ngspice-draw" "css_element"

  Scenario: A teacher can draw on a simulation board
    Given I am on the "Sim" "page activity" page logged in as teacher1
    Then "Wire" "button" should exist in the ".filter-ngspice-draw" "css_element"
    And "Copy code for a Moodle page" "button" should exist in the ".filter-ngspice-draw" "css_element"
    And I press "Run simulation"
    And I should see "8 V"

  Scenario: An empty drawing gives advice instead of a result
    Given I am on the "Draw" "page activity" page logged in as student1
    When I press "Run simulation"
    Then I should see "The board is empty"
