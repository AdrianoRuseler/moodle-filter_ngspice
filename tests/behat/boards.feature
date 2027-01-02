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
      | page     | Sweep   | C1     | 1             | <pre class="ngspice-netlist">Low-pass<br>V1 in 0 PULSE(0 5 0 1u 1u 5m 10m)<br>R1 in out 1k<br>C1 out 0 1u<br>.tran 10u 5m<br>.plot tran v(in)-v(out) title "Resistor"<br>.end</pre>                                                             |
      | page     | Wrong   | C1     | 1             | <pre class="ngspice-netlist">Wrong model<br>V1 in 0 5<br>Q1 in in 0 nomodel<br>.op<br>.end</pre>                                                                                                                                                |
      | page     | Gain    | C1     | 1             | <pre class="ngspice-netlist">Divisor de tensão<br>V1 in 0 10<br>R1 in out 1k<br>R2 out 0 3k<br>.tf v(out) V1<br>.end</pre>                                                                                                                      |
      | page     | Corner  | C1     | 1             | <pre class="ngspice-netlist">RC<br>V1 in 0 DC 0 AC 1<br>R1 in out 1k<br>C1 out 0 100n<br>.ac dec 40 1 1meg<br>.meas ac fc WHEN vdb(out)=-3.0103 FALL=1<br>.end</pre>                                                                            |
      | page     | Noise   | C1     | 1             | <pre class="ngspice-netlist">RC<br>V1 in 0 DC 0 AC 1<br>R1 in out 10k<br>C1 out 0 1n<br>.noise v(out) V1 dec 20 1 10meg<br>.end</pre>                                                                                                           |
      | page     | Block   | C1     | 1             | <pre class="ngspice-draw">part V V1 12 12 0 1.5<br>part GND - 12 14 0<br>part XS A1 20 10 0 gain gain=4<br>part LABEL - 23 10 0 out<br>part R R1 28 12 1 1k<br>wire 12 10 17 10 h<br>wire 23 10 28 10 h<br>wire 28 14 12 14 h<br>.op</pre>      |
      | page     | Table   | C1     | 1             | <pre class="ngspice-draw">part R R1 20 11 0 1k<br>.op</pre>                                                                                                                                                                                     |
      | page     | Opamp   | C1     | 1             | <pre class="ngspice-draw">part OPAMP XU1 20 11 0 15<br>.op</pre>                                                                                                                                                                                |
      | page     | Timer   | C1     | 1             | <pre class="ngspice-draw">part TIMER XT1 20 11 0 UA555<br>.op</pre>                                                                                                                                                                             |
      | page     | Pwm     | C1     | 1             | <pre class="ngspice-draw">part PWM XP1 20 11 0 TL494<br>.op</pre>                                                                                                                                                                               |
      | page     | Jfet    | C1     | 1             | <pre class="ngspice-draw">part NJF J1 20 11 0 VTO=-2 BETA=1m<br>.op</pre>                                                                                                                                                                       |
      | page     | Diode   | C1     | 1             | <pre class="ngspice-draw">part D D1 20 11 0<br>.op</pre>                                                                                                                                                                                        |
      | page     | Zener   | C1     | 1             | <pre class="ngspice-draw">part ZENER D1 20 11 0 5.1<br>.op</pre>                                                                                                                                                                                |

  Scenario: A student simulates digital chips
    Given the following "activities" exist:
      | activity | name | course | contentformat | content |
      | page     | Chip | C1     | 1             | <pre class="ngspice-netlist">Chip<br>.param vcc=5<br>V1 in 0 0<br>X1 in out 74HC04<br>R1 out 0 10k<br>.op<br>.end</pre><pre class="ngspice-draw">part V V1 4 10 0 5<br>part GND - 4 12 0<br>part IC XIC1 8 8 0 74HC04<br>part LABEL - 10 8 0 q<br>wire 4 8 6 8 h<br>.op</pre> |
    And I am on the "Chip" "page activity" page logged in as student1
    When I click on "Run simulation" "button" in the ".filter-ngspice" "css_element"
    Then I should see "5 V" in the ".filter-ngspice" "css_element"
    And "Digital chip (74HC, 74LS)" "button" should exist in the ".filter-ngspice-draw" "css_element"
    And I click on "Run simulation" "button" in the ".filter-ngspice-draw" "css_element"
    And I should see "v(q)" in the ".filter-ngspice-draw" "css_element"

  Scenario: A student simulates a netlist
    Given I am on the "Netlist" "page activity" page logged in as student1
    When I press "Run simulation"
    Then I should see "v(out)"
    And I should see "8 V"

  Scenario: A netlist has colours, also after a change
    Given I am on the "Netlist" "page activity" page logged in as student1
    Then "//span[@class='filter-ngspice-title'][text()='Divider']" "xpath_element" should exist
    And "//div[@data-line='5']/span[@class='filter-ngspice-command'][text()='.op']" "xpath_element" should exist
    And I set the field with xpath "//textarea[contains(@class, 'filter-ngspice-code-area')]" to "New title"
    And "//span[@class='filter-ngspice-title'][text()='New title']" "xpath_element" should exist
    And "//span[@class='filter-ngspice-command']" "xpath_element" should not exist
    And I press "Reset"
    And "//span[@class='filter-ngspice-title'][text()='Divider']" "xpath_element" should exist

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

  Scenario: The extra lines of a board have colours and numbers
    Given I am on the "Sim" "page activity" page logged in as student1
    When I set the field "Extra SPICE lines (.meas, plot, .ic, .temp, .options...)" to multiline:
      """
      .temp 50
      * note
      .ic v(out)=1
      """
    Then "//div[@data-line='1']/span[@class='filter-ngspice-command'][text()='.temp']" "xpath_element" should exist
    And "//div[@data-line='2']/span[@class='filter-ngspice-comment'][text()='* note']" "xpath_element" should exist
    And "//div[@data-line='3']/span[@class='filter-ngspice-node'][text()='out']" "xpath_element" should exist
    And I press "Run simulation"
    And I should see "8 V"
    And I press "Reset"
    And "//div[@data-line='2']" "xpath_element" should not exist

  Scenario: An empty drawing gives advice instead of a result
    Given I am on the "Draw" "page activity" page logged in as student1
    When I press "Run simulation"
    Then I should see "The board is empty"

  Scenario: The results of a simulation over time are plotted
    Given I am on the "Sweep" "page activity" page logged in as student1
    When I press "Run simulation"
    Then "canvas[aria-label='Voltage (V)']" "css_element" should exist in the ".filter-ngspice" "css_element"
    And "canvas[aria-label='Current (mA)']" "css_element" should exist in the ".filter-ngspice" "css_element"
    And "canvas[aria-label='Resistor (V)']" "css_element" should exist in the ".filter-ngspice" "css_element"
    # A signal that is hidden stays hidden in the next run.
    And I set the field "v(in)" to "0"
    And I press "Run simulation"
    And the field "v(in)" matches value "0"

  Scenario: The values of an operating point are in a table
    Given I am on the "Netlist" "page activity" page logged in as student1
    When I press "Run simulation"
    Then "8 V" "text" should exist in the ".filter-ngspice .tabulator" "css_element"
    And I should not see "Show data points"
    And "Download CSV" "button" should exist in the ".filter-ngspice" "css_element"

  Scenario: The data points of a simulation over time can be shown
    Given I am on the "Sweep" "page activity" page logged in as student1
    When I press "Run simulation"
    Then ".tabulator" "css_element" should not exist
    And "Download CSV" "button" should exist in the ".filter-ngspice" "css_element"
    And I press "Show data points"
    And I should see "v(in)-v(out)" in the ".filter-ngspice .tabulator-header" "css_element"
    And I should see "0 s" in the ".filter-ngspice .tabulator-tableholder" "css_element"
    And I press "Hide data points"
    And ".tabulator" "css_element" should not be visible

  Scenario: The log of ngspice can be shown, also after a mistake
    Given I am on the "Sweep" "page activity" page logged in as student1
    When I press "Run simulation"
    Then I should not see "Transient Solution"
    And "Download log" "button" should exist in the ".filter-ngspice" "css_element"
    And I press "Show log"
    And I should see "Transient Solution" in the ".filter-ngspice-log" "css_element"
    And I press "Hide log"
    And I should not see "Transient Solution"
    And I am on the "Wrong" "page activity" page
    And I press "Run simulation"
    And I press "Show log"
    And I should see "circuit not parsed" in the ".filter-ngspice-log" "css_element"

  Scenario: Gain and resistances have their units, also with accents in the title
    Given I am on the "Gain" "page activity" page logged in as student1
    When I press "Run simulation"
    Then I should see "Input resistance" in the ".filter-ngspice .tabulator" "css_element"
    And I should see "4 kΩ" in the ".filter-ngspice .tabulator" "css_element"
    And I should see "750 Ω" in the ".filter-ngspice .tabulator" "css_element"

  Scenario: Measurements and the total noise are in tables
    Given I am on the "Corner" "page activity" page logged in as student1
    When I press "Run simulation"
    Then I should see "Measurements" in the ".filter-ngspice .tabulator-header" "css_element"
    And I should see "1.592 k" in the ".filter-ngspice .tabulator" "css_element"
    And I am on the "Noise" "page activity" page
    And I press "Run simulation"
    And I should see "Total noise (RMS)" in the ".filter-ngspice .tabulator-header" "css_element"
    And I should see "2.034 µV" in the ".filter-ngspice .tabulator" "css_element"

  Scenario: More parts can be shown, and a block is simulated
    Given I am on the "Block" "page activity" page logged in as student1
    And "Transformer (coupled inductors)" "button" should not be visible
    When I press "More parts"
    Then "Transformer (coupled inductors)" "button" should be visible
    And I press "Run simulation"
    And I should see "6 V" in the ".filter-ngspice .tabulator" "css_element"

  Scenario: The help of the board can be shown and hidden
    Given I am on the "Block" "page activity" page logged in as student1
    And I should not see "Drag from a pin to draw a wire."
    When I press "Help"
    Then I should see "Drag from a pin to draw a wire."
    And I press "Help"
    And I should not see "Drag from a pin to draw a wire."

  Scenario: The analysis can be edited as SPICE text
    Given I am on the "Block" "page activity" page logged in as student1
    When I set the field "Analysis" to "Over time (transient)"
    And I set the field "Analysis" to "SPICE text"
    Then the field "Analysis" matches value "SPICE text"
    And I set the field with xpath "//label[starts-with(., 'SPICE text')]/input" to ".op"
    And the field "Analysis" matches value "SPICE text"
    And I press "Run simulation"
    And I should see "6 V" in the ".filter-ngspice .tabulator" "css_element"

  Scenario: A plot can be saved, and the picture libraries are found
    Given I am on the "Block" "page activity" page logged in as student1
    And I set the field "Analysis" to "Over time (transient)"
    When I press "Run simulation"
    Then "Download Vega-Lite" "button" should exist
    And I press "Download SVG"
    And I wait "2" seconds
    And I should not see "The file could not be made."

  Scenario: The parameters of a model are shown in a table
    Given I am on the "Table" "page activity" page logged in as student1
    And I press "Fit circuit"
    And I click on "//div[contains(@class, 'filter-ngspice-draw')]//*[name()='svg' and @role='application']" "xpath_element"
    And I should not see "Sheet resistance"
    When I press "Model parameters"
    Then the following should exist in the "Model parameters: Resistor" table:
      | Name           | Parameter                                      | Example |
      | RSH            | Sheet resistance                               | 50      |
      | NARROW (DW)    | Narrowing due to side etching, on each side    | 1e-7    |
    And I press "Model parameters"
    And I should not see "Sheet resistance"

  Scenario: An op-amp has its own values or a real model
    Given I am on the "Opamp" "page activity" page logged in as student1
    And I press "Fit circuit"
    And I click on "//div[contains(@class, 'filter-ngspice-draw')]//*[name()='svg' and @role='application']" "xpath_element"
    And the field "Output limit (V)" matches value "15"
    When I set the field "Model" to "TL072 – 3 MHz, 13 V/µs"
    Then I should see "V+ and V− need a supply"
    And "Output limit (V)" "field" should not exist
    And I set the field "Model" to "Custom (own values)"
    And the field "Output limit (V)" matches value "15"

  Scenario: The 555 timer has its eight pins
    Given I am on the "Timer" "page activity" page logged in as student1
    And "555 timer" "button" should exist
    And I press "Fit circuit"
    When I click on "//div[contains(@class, 'filter-ngspice-draw')]//*[name()='svg' and @role='application']" "xpath_element"
    Then I should see "1 GND · 2 TRIG · 3 OUT"
    And I press "Run simulation"
    And I should see "XT1 has a pin that is not connected."

  Scenario: A PWM controller can be a TL494 or an SG3525A
    Given I am on the "Pwm" "page activity" page logged in as student1
    And "PWM controller" "button" should exist
    And I press "Fit circuit"
    When I click on "//div[contains(@class, 'filter-ngspice-draw')]//*[name()='svg' and @role='application']" "xpath_element"
    Then I should see "3 FB · 4 DTC"
    And I set the field "Model" to "SG3525A"
    And I should see "3 SYNC · 4 OSC"

  Scenario: A JFET can be a real transistor
    Given I am on the "Jfet" "page activity" page logged in as student1
    And I press "Fit circuit"
    And I click on "//div[contains(@class, 'filter-ngspice-draw')]//*[name()='svg' and @role='application']" "xpath_element"
    And the field "Model values" matches value "VTO=-2 BETA=1m"
    When I set the field "Model" to "J201 – IDSS 4.3 mA, VGS(off) −2.3 V"
    Then "//*[name()='text' and text()='J201']" "xpath_element" should exist
    And I set the field "Model values" to "VTO=-0.7 BETA=3m"
    And the field "Model" matches value "LEVEL 1 – Shichman-Hodges"
    And "//*[name()='text' and text()='J201']" "xpath_element" should not exist

  Scenario: A diode can be a real part
    Given I am on the "Diode" "page activity" page logged in as student1
    And I press "Fit circuit"
    And I click on "//div[contains(@class, 'filter-ngspice-draw')]//*[name()='svg' and @role='application']" "xpath_element"
    And the field "Model" matches value "Custom (own values)"
    When I set the field "Model" to "1N4007 – 1 kV, 1 A"
    Then "//*[name()='text' and text()='1N4007']" "xpath_element" should exist
    And I set the field "Model" to "3.0SMCJ22A – VBR 25.3 V"
    And "Model values" "field" should not exist
    And I set the field "Model" to "Custom (own values)"
    And "Model values" "field" should exist

  Scenario: The circuit can be saved as a picture
    Given I am on the "Block" "page activity" page logged in as student1
    When I press "Download circuit (SVG)"
    Then "Download circuit (SVG)" "button" should exist
    And "//*[name()='svg' and contains(@style, 'visibility:hidden')]" "xpath_element" should not exist

  Scenario: A Zener diode can be a real part
    Given I am on the "Zener" "page activity" page logged in as student1
    And I press "Fit circuit"
    And I click on "//div[contains(@class, 'filter-ngspice-draw')]//*[name()='svg' and @role='application']" "xpath_element"
    And the field "Model" matches value "Custom (own values)"
    When I set the field "Model" to "1N4742A – 12 V (21 mA)"
    Then "//*[name()='text' and text()='1N4742A']" "xpath_element" should exist
    And "//optgroup[@label='1N47xxA, 1 W']" "xpath_element" should exist
    And the field "Zener voltage (V)" matches value "12.0"
