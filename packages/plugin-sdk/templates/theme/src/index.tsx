import { defineTheme } from 'volt-plugin-sdk';
import './style.css';

/**
 * Level 4: the code of the theme. Replace a part of the interface with your own component, for example
 * theme.parts.replace('core.toolbar', MyToolbar). The ids of the parts:
__PARTS__
 *
 * A part can hold a named place for another part. Draw it with <Place name="..." />:
__PLACES__
 */
export default defineTheme({
    activate() {}
});
