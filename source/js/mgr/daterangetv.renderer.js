/**
 * Output Renderer for DaterangeTV
 *
 * @package daterangetv
 * @subpackage output renderer
 * @return {string}
 */

DaterangeTV.Renderer = function (value) {
    if (!value.length) {
        return '';
    }

    // Date only strings are parsed as UTC, so add a time to get the local date
    var parseDate = function (date) {
        return new Date(date.replace(/^(\d{4}-\d{2}-\d{2})$/, '$1T00:00:00').replace(' ', 'T'));
    };
    var hasTime = function (date) {
        return /\d{1,2}:\d{2}/.test(date || '');
    };

    var data = value.split('||'),
        start = (data.length >= 1) ? parseDate(data[0]) : false,
        end = (data.length >= 2) ? parseDate(data[1]) : false,
        format = MODx.config['daterangetv.manager_format'].split('|'),
        separator = MODx.config['daterangetv.separator'],
        dayPos = MODx.config['daterangetv.manager_format'].search(/[djz]/),
        monthPos = MODx.config['daterangetv.manager_format'].search(/[FmMn]/),
        yearPos = MODx.config['daterangetv.manager_format'].search(/[oYy]/),
        daysBeforeMonths = monthPos > dayPos,
        yearsFirst = dayPos === -1 || monthPos === -1 || yearPos === -1 || yearPos < monthPos || yearPos < dayPos,
        result = '';
    
    if (start && start.getTime() === start.getTime() && (hasTime(data[0]) || hasTime(data[1]))) {
        var formatDate = function (date) {
            return Ext.util.Format.date(date, format[0] + format[1] + format[2]);
        };
        var formatTime = function (date) {
            return Ext.util.Format.date(date, MODx.config['manager_time_format']);
        };
        var formatDateTime = function (date, raw) {
            return hasTime(raw) ? formatDate(date) + ', ' + formatTime(date) : formatDate(date);
        };
        result = formatDateTime(start, data[0]);
        if (end && end.getTime() > start.getTime()) {
            if (hasTime(data[0]) && hasTime(data[1]) && start.toDateString() === end.toDateString()) {
                result += separator + formatTime(end);
            } else {
                result += separator + formatDateTime(end, data[1]);
            }
        }
    } else if (start && start.getTime() === start.getTime()) {
        if (end && end.getTime() === end.getTime()) {
            if (start.getFullYear() !== end.getFullYear()) {
                result = Ext.util.Format.date(start, format[0] + format[1] + format[2]) + separator + Ext.util.Format.date(end, format[0] + format[1] + format[2]);
            } else {
                if (start.getMonth() !== end.getMonth()) {
                    if (yearsFirst) {
                        result = Ext.util.Format.date(start, format[0] + format[1] + format[2]) + separator + Ext.util.Format.date(end, format[1] + format[2]);
                    } else {
                        result = Ext.util.Format.date(start, format[0] + format[1]) + separator + Ext.util.Format.date(end, format[0] + format[1] + format[2]);
                    }
                } else {
                    if (start.getDate() !== end.getDate()) {
                        if (yearsFirst) {
                            if (daysBeforeMonths) {
                                result = Ext.util.Format.date(start, format[0] + format[1]) + separator + Ext.util.Format.date(end, format[1] + format[2]);
                            } else {
                                result = Ext.util.Format.date(start, format[0] + format[1] + format[2]) + separator + Ext.util.Format.date(end, format[2]);
                            }
                        } else {
                            if (daysBeforeMonths) {
                                result = Ext.util.Format.date(start, format[0]) + separator + Ext.util.Format.date(end, format[0] + format[1] + format[2]);
                            } else {
                                result = Ext.util.Format.date(start, format[0] + format[1]) + separator + Ext.util.Format.date(end, format[1] + format[2]);
                            }
                        }
                    } else {
                        result = Ext.util.Format.date(start, format[0] + format[1] + format[2]);
                    }
                }
            }
        } else {
            result = Ext.util.Format.date(start, format[0] + format[1] + format[2]);
        }
    }
    return result;
};
