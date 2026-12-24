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
 * Runs circuits in pages: <pre class="ngspice-netlist"> for a SPICE netlist, <pre class="ngspice-draw"> for a drawing, and
 * <pre class="ngspice-sim"> for a drawing whose values students can change, but not the circuit.
 *
 * @package    filter_ngspice
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class text_filter extends \core_filters\text_filter {
    /**
     * Loads the viewer when the text holds a circuit, and marks the boards that this person can draw on.
     *
     * @param string $text
     * @param array $options
     * @return string
     */
    public function filter($text, array $options = []) {
        global $PAGE;
        static $loaded = false;
        if (!is_string($text) || !preg_match('/<pre[^>]*\bngspice-(netlist|draw|sim)\b/i', $text)) {
            return $text;
        }
        if (!$loaded) {
            $loaded = true;
            $worker = new \moodle_url('/filter/ngspice/vendor/worker.js');
            $PAGE->requires->js_call_amd('filter_ngspice/viewer', 'init', [$worker->out(false)]);
        }
        // Teachers draw on an ngspice-sim board; students change values and simulate. Teachers, also those who cannot
        // edit the course, are the people who can see hidden activities here.
        if (stripos($text, 'ngspice-sim') !== false && has_capability('moodle/course:viewhiddenactivities', $this->context)) {
            $text = preg_replace('/<pre(?=[^>]*\bngspice-sim\b)/i', '<pre data-ngspice-edit="1"', $text);
        }
        // Only people who can edit the pages here have a use for the code of a drawing.
        if (has_capability('moodle/course:manageactivities', $this->context)) {
            $text = preg_replace('/<pre(?=[^>]*\bngspice-(sim|draw)\b)/i', '<pre data-ngspice-code="1"', $text);
        }
        return $text;
    }
}
