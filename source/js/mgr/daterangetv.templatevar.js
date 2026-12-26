DaterangeTV.combo.TV = function (config) {
    config = config || {};
    Ext.applyIf(config, {
        name: 'tv',
        hiddenName: 'tv',
        displayField: 'name',
        valueField: 'id',
        fields: ['name', 'id'],
        pageSize: 20,
        url: DaterangeTV.config.connectorUrl,
        baseParams: {
            action: 'mgr/tvs/getlist',
            combo: true
        }
    });
    DaterangeTV.combo.TV.superclass.constructor.call(this, config);
};
Ext.extend(DaterangeTV.combo.TV, MODx.combo.ComboBox);
Ext.reg('daterangetv-combo-tv', DaterangeTV.combo.TV);

Ext.apply(Ext.form.VTypes, {
    daterange: function (val, field) {
        var date = field.parseDate(val);
        if (!date) {
            return false;
        }
        var start = Ext.getCmp(field.startDateField);
        var end = Ext.getCmp(field.endDateField);
        if (start) {
            if (!start.maxValue || (date.getTime() !== start.maxValue.getTime())) {
                start.setMaxValue(date);
                start.validate();
            }
        }
        if (end) {
            if (!end.minValue || (date.getTime() !== end.minValue.getTime())) {
                end.setMinValue(date);
                end.validate();
            }
        }
        /*
         * Always return true since we're only using this vtype to set the
         * min/max allowed values (these are tested for after the vtype test)
         */
        return true;
    }
});

// the save button marks invalid fields without a message, which would replace the message of the validation
DaterangeTV.combo.markInvalid = function (msg) {
    if (msg) {
        this.constructor.prototype.markInvalid.call(this, msg);
    }
};

// MODX 3 does not translate the Ext texts, when the manager language differs from the site language
DaterangeTV.combo.getStartDay = function () {
    return parseInt(MODx.config.manager_week_start, 10) || 0;
};

DaterangeTV.combo.getDateConfig = function () {
    return {
        startDay: DaterangeTV.combo.getStartDay(),
        blankText: _('field_required'),
        invalidText: _('ext_dateinv'),
        minText: _('ext_datemin'),
        maxText: _('ext_datemax'),
        menu: DaterangeTV.combo.createDateMenu()
    };
};

// the date menu with a translated date picker, the date field destroys it
DaterangeTV.combo.createDateMenu = function () {
    var menu = new Ext.menu.DateMenu({
            hideOnClick: false,
            focusOnSelect: false,
            todayText: _('today'),
            todayTip: _('ext_today_tip'),
            nextText: _('ext_nextmonth'),
            prevText: _('ext_prevmonth'),
            monthYearText: _('ext_choosemonth'),
            okText: _('ok'),
            cancelText: _('cancel'),
            monthNames: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august',
                'september', 'october', 'november', 'december'].map(function (key) {
                return _(key);
            }),
            dayNames: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].map(function (key) {
                return _(key);
            })
        }),
        picker = menu.picker,
        createMonthPicker = picker.createMonthPicker;
    // the month selection of the date picker reads the global month names instead of the own ones
    picker.createMonthPicker = function () {
        var monthNames = Date.monthNames;
        Date.monthNames = this.monthNames;
        createMonthPicker.call(this);
        Date.monthNames = monthNames;
    };
    return menu;
};

DaterangeTV.combo.DaterangeTV = function (config) {
    config = config || {};
    Ext.applyIf(config, {
        xtype: 'panel',
        layout: 'column',
        autoHeight: true,
        border: false,
        items: [{
            xtype: 'panel',
            columnWidth: 0.5,
            layout: 'form',
            labelAlign: 'top',
            border: false,
            items: [
                config.showTime ? this.createDateTimeField(config, 'from') : new Ext.form.DateField(Ext.apply({
                    fieldLabel: _('daterangetv.from'),
                    name: 'from' + config.tvId + '[]',
                    id: 'from' + config.tvId,
                    format: config.daterangeFormat,
                    dateWidth: 200,
                    allowBlank: config.allowBlank,
                    value: config.daterangeStart,
                    msgTarget: 'under',
                    markInvalid: DaterangeTV.combo.markInvalid,
                    vtype: 'daterange',
                    labelStyle: 'padding-top:4px',
                    endDateField: 'to' + config.tvId, // id of the end date field
                    listeners: {
                        afterrender: {
                            fn: this.addToResourceForm
                        },
                        change: {
                            fn: this.daterangeOnChange,
                            scope: this
                        }
                    }
                }, DaterangeTV.combo.getDateConfig()))
            ]
        }, {
            xtype: 'panel',
            columnWidth: 0.5,
            layout: 'form',
            labelAlign: 'top',
            border: false,
            items: [
                config.showTime ? this.createDateTimeField(config, 'to') : new Ext.form.DateField(Ext.apply({
                    fieldLabel: _('daterangetv.to'),
                    name: 'to' + config.tvId + '[]',
                    id: 'to' + config.tvId,
                    format: config.daterangeFormat,
                    dateWidth: 200,
                    allowBlank: true,
                    value: config.daterangeEnd,
                    msgTarget: 'under',
                    markInvalid: DaterangeTV.combo.markInvalid,
                    vtype: 'daterange',
                    labelStyle: 'padding-top:4px',
                    startDateField: 'from' + config.tvId, // id of the start date field
                    listeners: {
                        afterrender: {
                            fn: this.addToResourceForm
                        },
                        change: {
                            fn: this.daterangeOnChange,
                            scope: this
                        }
                    }
                }, DaterangeTV.combo.getDateConfig()))
            ]
        }]
    });
    DaterangeTV.combo.DaterangeTV.superclass.constructor.call(this, config);
};
Ext.extend(DaterangeTV.combo.DaterangeTV, MODx.Panel, {
    createDateTimeField: function (config, type) {
        var panel = this,
            isStart = type === 'from';
        return new Ext.ux.form.DateTime({
            fieldLabel: _('daterangetv.' + type),
            name: type + config.tvId + '[]',
            id: type + config.tvId,
            itemId: type + config.tvId,
            dateFormat: config.daterangeFormat,
            timeFormat: config.timeFormat,
            startDay: DaterangeTV.combo.getStartDay(),
            allowBlank: isStart ? config.allowBlank : true,
            value: isStart ? config.daterangeStart : config.daterangeEnd,
            labelStyle: 'padding-top:4px',
            selectOnFocus: true,
            // validate the date and the time field, also when the date is invalid
            validate: function () {
                var dateValid = this.df.validate(),
                    timeValid = this.tf.validate();
                return dateValid && timeValid;
            },
            markInvalid: DaterangeTV.combo.markInvalid,
            // the time field is filled, when the date field is left, so select the time to overwrite it by typing
            setTime: function (date) {
                Ext.ux.form.DateTime.prototype.setTime.call(this, date);
                if (date && this.tf.el && document.activeElement === this.tf.el.dom) {
                    this.tf.el.dom.select();
                }
            },
            // use today at midnight instead of now, when only the date or the time is entered
            initDateValue: function () {
                this.dateValue = new Date().clearTime();
            },
            dateConfig: DaterangeTV.combo.getDateConfig(),
            timeConfig: {
                blankText: _('field_required'),
                invalidText: _('ext_timeinv')
            },
            timeValidator: function () {
                return panel.getTimeError(config, type);
            },
            listeners: {
                afterrender: {
                    fn: function (field) {
                        this.addMessageTarget(field);
                        this.addValidationListeners(field);
                        this.addToResourceForm(field);
                    },
                    scope: this
                },
                change: {
                    fn: this.daterangeOnChange,
                    scope: this
                }
            }
        });
    },
    // the save button of the resource validates all fields of the resource form
    addToResourceForm: function (field) {
        var resource = Ext.getCmp('modx-panel-resource');
        if (resource) {
            var form = resource.getForm();
            form.add(field);
            field.on('destroy', function () {
                form.remove(field);
            });
        }
    },
    // show the messages of the date and the time field once below the whole date input
    addMessageTarget: function (field) {
        var subFields = [field.df, field.tf],
            target = Ext.DomHelper.insertAfter(field.wrap, {
                tag: 'div',
                cls: 'x-form-invalid-msg',
                style: 'display: none'
            }, true),
            showMessage = function (changed) {
                if (changed.preventMark) {
                    return;
                }
                var messages = [];
                Ext.each(subFields, function (subField) {
                    var message = subField.getActiveError();
                    if (message && messages.indexOf(message) === -1) {
                        messages.push(message);
                    }
                });
                Ext.each(subFields, function (subField) {
                    subField.el[messages.length ? 'addClass' : 'removeClass'](subField.invalidClass);
                });
                target.update(messages.join('<br>'));
                target.setDisplayed(messages.length ? 'block' : false);
            };
        Ext.each(subFields, function (subField) {
            // Ext should not show own messages for the date and the time field
            subField.msgTarget = '';
            subField.on('invalid', showMessage);
            subField.on('valid', showMessage);
        });
    },
    // validate both inputs as soon as a date or a time field is changed
    addValidationListeners: function (field) {
        Ext.each([field.df, field.tf], function (subField) {
            var check = function () {
                if (subField === field.df) {
                    field.updateDate();
                } else {
                    field.updateTime();
                }
                field.updateHidden();
                this.daterangeOnChange();
            };
            subField.on('select', check, this);
            // Ext does not fire the blur event of the date field, when the time field is focused with the tab key
            subField.el.on('blur', check, this, {delay: 50});
        }, this);
    },
    // the date fields show an error for a wrong order of the days, so only the order of the times is checked here
    getTimeError: function (config, type) {
        var from = Ext.getCmp('from' + config.tvId),
            to = Ext.getCmp('to' + config.tvId),
            start = from ? from.getValue() : '',
            end = to ? to.getValue() : '';
        if (!start || !end || end >= start || start.format('Y-m-d') !== end.format('Y-m-d')) {
            return true;
        }
        var format = config.daterangeFormat + ' ' + config.timeFormat;
        return type === 'from' ?
            String.format(_('ext_datemax'), end.format(format)) :
            String.format(_('ext_datemin'), start.format(format));
    },
    daterangeSetLimits: function () {
        var from = Ext.getCmp('from' + this.config.tvId),
            to = Ext.getCmp('to' + this.config.tvId),
            start = from.getValue(),
            end = to.getValue();
        from.df.setMaxValue(end ? end.clone().clearTime() : null);
        to.df.setMinValue(start ? start.clone().clearTime() : null);
        from.validate();
        to.validate();
    },
    daterangeResetLimits: function () {
        var from = Ext.getCmp('from' + this.config.tvId),
            to = Ext.getCmp('to' + this.config.tvId);
        // the daterange vtype is not called for an empty field, so remove the limit of the other field here
        if (!from.getRawValue()) {
            to.setMinValue(null);
            to.validate();
        }
        if (!to.getRawValue()) {
            from.setMaxValue(null);
            from.validate();
        }
    },
    daterangeOnChange: function () {
        if (this.config.showTime) {
            this.daterangeSetLimits();
        } else {
            this.daterangeResetLimits();
        }
        var values = {
            from: Ext.getCmp('from' + this.config.tvId, this.config.daterangeFormat).getValue(),
            to: Ext.getCmp('to' + this.config.tvId, this.config.daterangeFormat).getValue()
        };
        this.setTVValue(values);
    },
    setTVValue: function (values) {
        var oldFromToDate = this.getTVValue();
        var fromDate = '';
        var toDate = '';
        var fromToDate = '';
        var format = this.config.showTime ? 'Y-m-d H:i:s' : 'Y-m-d';
        if (values.from) {
            fromDate = new Date(values.from).format(format);
            fromToDate = fromDate + '||';
            if (values.to) {
                toDate = new Date(values.to).format(format);
                fromToDate = fromToDate + toDate;
            }
        }
        if (this.config.endTV && Ext.get('tv' + this.config.endTV)) {
            Ext.get('tv' + this.config.tvId).set({'value': fromDate});
            Ext.get('tv' + this.config.endTV).set({'value': toDate});
        } else {
            Ext.get('tv' + this.config.tvId).set({'value': fromToDate});
        }
        if (oldFromToDate !== fromToDate) {
            MODx.fireResourceFormChange();
        }
    },
    getTVValue: function () {
        var fromToDate = Ext.get('tv' + this.config.tvId).getValue();
        if (this.config.endTV && Ext.get('tv' + this.config.endTV)) {
            var toDate = Ext.get('tv' + this.config.endTV).getValue();
            if (toDate) {
                fromToDate = fromToDate + '||' + Ext.get('tv' + this.config.endTV).getValue();
            }
        }
        return fromToDate;
    }
});
Ext.reg('daterangetv-combo-daterangetv', DaterangeTV.combo.DaterangeTV);
