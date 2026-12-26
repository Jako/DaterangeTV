## Input Options

The following input options could be set in template variable settings:

| Setting                     | Description                                                                                                                                                                                                   | Default             |
|-----------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------|
| Allow Blank                 | If set to No, MODX will not allow the user to save the Resource until a valid, non-blank value has been entered in the From Date input.                                                                       | Yes                 |
| Date Format                 | The format must be valid according to [Ext JS Date](https://docs.sencha.com/extjs/3.4.0/#!/api/Date).                                                                                                         | Manager date format |
| End Value Template Variable | Template Variable that contains the end value of the daterange. If used, the DaterangeTV contains only the start value. The end value template variable should be created as a hidden template variable type. | -                   |
| Show Time                   | Enter a time for the start and the end of the daterange. The values are then saved with the time.                                                                                                              | No                  |
| Time Format                 | The format must be valid according to [Ext JS Date](https://docs.sencha.com/extjs/3.4.0/#!/api/Date). Only used with `Show Time`.                                                                             | Manager time format |

### Date Picker

The date picker uses the language of the manager and starts the week on the day
set in the MODX `manager_week_start` system setting. The Resource can't be saved,
while the end of the daterange is before its start.

### Times

With `Show Time` enabled, a range on one day is shown as
`24 December 2026, 10:00 – 12:00`. A range over several days is shown with date
and time for both values. Values that were saved without a time are shown
without one, until they are changed. The column renderer shows the time in the
manager time format, if the value contains one.

## Output Options

The following output options could be set in template variable settings if the
output type is set to `Date Range (From <> To)`. Another possibility is to
assign the settings as properties to the MODX tag[^1].

[^1]: The daterange template variable could be formatted in templates or template chunks with the following tag syntax: ```[[*tvname? &format=`%e| %B |%Y` &locale=`de_DE.utf8`]]```

| Setting     | Description                                                                                                                                 | Default                      |
|-------------|---------------------------------------------------------------------------------------------------------------------------------------------|------------------------------|
| Date Format | A between day, month and year by &#124; separated list of [strftime](https://www.php.net/manual/en/function.strftime.php) placeholders[^2]. | %e.&#124; %B &#124;%Y        |
| Separator   | String between the first and second part of the daterange.                                                                                  | ` – `                        |
| Locale      | Locale the daterange strings are formatted with.                                                                                            | MODX `locale` system setting |
| Time Format | [strftime](https://www.php.net/manual/en/function.strftime.php) placeholders for the time. Only used with `Show Time`.                        | %H:%M                        |

[^2]: If the output type is set to `Date Range (From <> To)` the output will be formatted removing equal days and months (and years - by showing only the start date).

## Snippet/Output filter

If the output options for the custom template variable could not be set (i.e. inside of MIGX),
a snippet or an output filter could be used. The snippet has the following
properties:

| Property        | Description                                                                                                                                 | Default                      |
|-----------------|---------------------------------------------------------------------------------------------------------------------------------------------|------------------------------|
| tvname          | Name of the DaterangeTV.                                                                                                                    | -                            |
| docid           | Resource where the DaterangeTV value is received from.                                                                                      | Current resource             |
| value           | Use your own value for the snippet output. The properties `tvname` and `docid` are ignored.                                                 | -                            |
| format          | A between day, month and year by &#124; separated list of [strftime](https://www.php.net/manual/en/function.strftime.php) placeholders[^2]. | `daterangetv.format` system setting |
| separator       | String between the first and second part of the daterange.                                                                                  | `daterangetv.separator` system setting |
| locale          | Locale the daterange strings are formatted with.                                                                                            | MODX `locale` system setting |
| stripEqualParts | Strip equal parts from the date range output (i.e. strip the year, if start and end of the date range have the same year).                  | Yes                          |
| showTime        | Show the time of values containing one (`1` or `0`). Has to be set, when the `value` property or an output filter is used.                  | Input option of the TV named in `tvname` |
| timeFormat      | [strftime](https://www.php.net/manual/en/function.strftime.php) placeholders for the time.                                                  | `daterangetv.time_format` system setting |

So the following snippet call could be used: 

```html
[[Daterange? 
&value=`2013-01-01||2013-01-02` 
&format=` %d.| %b. |%Y` 
&separator=`&thinsp;–&thinsp;` 
&locale=`de_DE.utf8`
]]
```

The snippet could work as an output filter, but then the options have to be a json
encoded array:

```html
[[*daterangetv:daterange=`{"format":"%d|%m.|%Y","separator":"–","locale":"de_DE.utf8"}`]]
```

## Column Renderer

The package contains a column renderer for e.g. MIGX or Collections. In
Collections you have to insert `DaterangeTV.Renderer` in the renderer option of
the grid column. The name option has to be filled with the template variable name prepended
with `tv_`.

You can't render the full value, when the `end value template variable` is
enabled. Then the column will only contain the first value and both values could
be rendered with the `DaterangeTV.Renderer`. The format of the date can be
changed with the system setting `daterangetv.manager_format` and the separator
between two dates with the system setting `daterangetv.separator`. If you want
to use only one column, you have to fill the Collections snippet renderer option
with `Daterange`.

## System Settings

DaterangeTV uses the following system settings in the namespace `daterangetv`:

| Key                        | Name                | Description                                                                                                                                                              | Default                   |
|----------------------------|---------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------|
| daterangetv.debug          | Debug               | Log debug information in the MODX error log.                                                                                                                             | No                        |
| daterangetv.format         | Date Format         | A between day, month and year by &#124; separated list with [strftime](https://www.php.net/manual/en/function.strftime.php) formats.                                     | "%e. &#124; %B &#124; %Y" |
| daterangetv.manager_format | Manager Date Format | A between day, month and year by &#124; separated list with [Ext JS Date](https://docs.sencha.com/extjs/3.4.0/#!/api/Date) formats to format the Collections/MIGX value. | "j. &#124; F &#124; Y"    |
| daterangetv.separator      | Separator           | String between the first and second part of the daterange.                                                                                                                | "&thinsp;–&thinsp;"       |
| daterangetv.time_format    | Time Format         | [strftime](https://www.php.net/manual/en/function.strftime.php) formats for the time.                                                                                   | "%H:%M"                   |
