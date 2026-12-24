<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

namespace filter_ngspice;

/**
 * Tests of the text filter: which boards it finds, and who can do what on them.
 *
 * @package    filter_ngspice
 * @category   test
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers     \filter_ngspice\text_filter
 */
final class text_filter_test extends \advanced_testcase {
    /**
     * Filters a text as a user with a role in a new course.
     *
     * @param string $text
     * @param string $role Short name of the role
     * @return string
     */
    private function filter_as(string $text, string $role): string {
        global $PAGE;
        $this->resetAfterTest();
        $course = $this->getDataGenerator()->create_course();
        $this->setUser($this->getDataGenerator()->create_and_enrol($course, $role));
        $context = \context_course::instance($course->id);
        $PAGE->set_context($context);
        return (new text_filter($context, []))->filter($text);
    }

    /**
     * A text without circuits stays as it is, also with the class name of the first versions.
     */
    public function test_other_text_is_not_changed(): void {
        foreach (['<p>ngspice</p>', '<pre>V1 in 0 5</pre>', '<pre class="ngspice">V1 in 0 5</pre>'] as $text) {
            $this->assertSame($text, $this->filter_as($text, 'editingteacher'));
        }
    }

    /**
     * Only editing teachers can copy the code of a drawing, and only teachers can draw on an ngspice-sim board.
     */
    public function test_marks_follow_the_role(): void {
        $expected = [
            'editingteacher' => ['draw' => [false, true], 'sim' => [true, true], 'netlist' => [false, false]],
            'teacher' => ['draw' => [false, false], 'sim' => [true, false], 'netlist' => [false, false]],
            'student' => ['draw' => [false, false], 'sim' => [false, false], 'netlist' => [false, false]],
        ];
        foreach ($expected as $role => $boards) {
            foreach ($boards as $board => [$edit, $code]) {
                $html = $this->filter_as('<pre class="ngspice-' . $board . '">.op</pre>', $role);
                $this->assertSame($edit, strpos($html, 'data-ngspice-edit="1"') !== false, "$role, $board: edit");
                $this->assertSame($code, strpos($html, 'data-ngspice-code="1"') !== false, "$role, $board: code");
                $this->assertStringContainsString('class="ngspice-' . $board . '">.op</pre>', $html);
            }
        }
    }

    /**
     * Every language has every string, with the same placeholders, and the page asks only for strings that exist.
     */
    public function test_language_strings_are_complete(): void {
        $read = function (string $language): array {
            $string = [];
            include(__DIR__ . "/../lang/$language/filter_ngspice.php");
            ksort($string);
            return $string;
        };
        $english = $read('en');
        $portuguese = $read('pt_br');
        $this->assertSame(array_keys($english), array_keys($portuguese));
        foreach ($english as $key => $text) {
            $this->assertSame(substr_count($text, '%'), substr_count($portuguese[$key], '%'), $key);
        }
        $viewer = file_get_contents(__DIR__ . '/../amd/src/viewer.js');
        $this->assertSame(1, preg_match('/const STRINGS = \[(.*?)\];/s', $viewer, $list));
        preg_match_all("/'(\w+)'/", $list[1], $keys);
        $this->assertNotEmpty($keys[1]);
        $this->assertSame([], array_diff($keys[1], array_keys($english)));
    }
}
