<?php
// This program is free software: you can redistribute it and/or modify it under the terms of the
// GNU General Public License as published by the Free Software Foundation, version 3 or later.
// It is distributed WITHOUT ANY WARRANTY. See <https://www.gnu.org/licenses/>.

namespace filter_ngspice\privacy;

/**
 * This plugin stores no personal data.
 *
 * @package filter_ngspice
 */
class provider implements \core_privacy\local\metadata\null_provider {
    /**
     * Reason for storing nothing.
     *
     * @return string
     */
    public static function get_reason(): string {
        return 'privacy:metadata';
    }
}
