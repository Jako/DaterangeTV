<?php
/**
 * DaterangeTV Output Render
 *
 * @package daterangetv
 * @subpackage output_render
 */

class DaterangeOutputRender extends modTemplateVarOutputRender
{
    /**
     * Process Output Render
     *
     * @param string $value
     * @param array $params
     * @return string
     */
    public function process($value, array $params = [])
    {
        // Load daterangetv class
        $corePath = $this->modx->getOption('daterangetv.core_path', null, $this->modx->getOption('core_path') . 'components/daterangetv/');
        /** @var DaterangeTV $daterangetv */
        $daterangetv = $this->modx->getService('daterangetv', 'DaterangeTV', $corePath . 'model/daterangetv/', [
            'core_path' => $corePath
        ]);

        $properties = array_merge($params, (is_array($this->tv->_properties)) ? $this->tv->_properties : []);

        $inputProperties = $this->tv->get('input_properties');
        if (!isset($properties['showTime']) || $properties['showTime'] === '') {
            $properties['showTime'] = $inputProperties['showTime'] ?? false;
        }
        // end value is stored in a different template variable
        if (isset ($inputProperties['endTV'])) {
            $resource = $this->modx->getObject('modTemplateVarResource', [
                'tmplvarid' => $inputProperties['endTV'],
                'contentid' => $this->getResourceId(),
            ]);
            $endValue = ($resource instanceof modTemplateVarResource) ? $resource->get('value') : '';
            $value = ($endValue != '') ? $value . '||' . $endValue : $value;
        }

        return $daterangetv->getDaterange($value, $properties);
    }

    /**
     * Get the ID of the resource the template variable is rendered for.
     *
     * MODX does not pass it to the output render, so it is read from the
     * arguments of modTemplateVar::getRender() in the call stack.
     *
     * @return int
     */
    private function getResourceId()
    {
        foreach (debug_backtrace(DEBUG_BACKTRACE_PROVIDE_OBJECT, 10) as $frame) {
            if ($frame['function'] === 'getRender' && !empty($frame['args'][4])) {
                return (int)$frame['args'][4];
            }
        }

        // the current resource is rendered
        return (int)$this->modx->resource->get('id');
    }
}

return 'DaterangeOutputRender';
