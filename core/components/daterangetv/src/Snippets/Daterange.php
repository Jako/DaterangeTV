<?php
/**
 * Snippet/Output Filter for DaterangeTV
 *
 * @package daterangetv
 * @subpackage snippet/output filter
 */

namespace TreehillStudio\DaterangeTV\Snippets;

use modTemplateVarResource;
use xPDO;

class Daterange extends OutputFilter
{
    /**
     * Get default snippet properties.
     *
     * @return array
     */
    public function getDefaultProperties()
    {
        return [
            'value' => '',
            'tvname' => '',
            'docid::int' => (isset($this->modx->resource)) ? $this->modx->resource->get('id') : 0,
            'format' => $this->daterangetv->getOption('format') ?: '%e.| %B |%Y',
            'separator' => $this->daterangetv->getOption('separator') ?: '&thinsp;–&thinsp;',
            'locale' => '',
            'showTime' => '',
            'timeFormat' => $this->daterangetv->getOption('time_format') ?: '%H:%M',
            'stripEqualParts' => true,
            'tag' => '',
            'options::associativeJson' => [],
            'input' => ''
        ];
    }

    /**
     * Execute the snippet and return the result.
     *
     * @return string
     */
    public function execute()
    {
        $value = $this->getProperty('value');
        $properties = $this->getProperties();
        if (!$value) {
            $tvname = $this->getProperty('tvname');
            $docid = $this->getProperty('docid');
            $tv = $this->modx->getObject('modTemplateVar', ['name' => $tvname]);
            if ($tv) {
                // Get the raw content of the TV
                $value = $tv->getValue($docid);
                $inputProperties = $tv->get('input_properties');
                if ($this->getProperty('showTime', '') === '') {
                    $properties['showTime'] = $inputProperties['showTime'] ?? false;
                }
                // end value is stored in a different template variable
                if (isset($inputProperties['endTV'])) {
                    $resource = $this->modx->getObject('modTemplateVarResource', [
                        'tmplvarid' => $inputProperties['endTV'],
                        'contentid' => $docid,
                    ]);
                    $endValue = ($resource instanceof modTemplateVarResource) ? $resource->get('value') : '';
                    $value = ($endValue != '') ? $value . '||' . $endValue : $value;
                }
            } else {
                $this->modx->log(xPDO::LOG_LEVEL_DEBUG, 'Template Variable ' . $tvname . ' not found.', '', 'DaterangeTV');
            }
        }

        return $this->daterangetv->getDaterange($value, $properties);
    }
}
