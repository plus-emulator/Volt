import { defineTheme } from 'volt-plugin-sdk';
import { SampleToolbar } from '../../sample/src/SampleToolbar';

/** Replaces the toolbar, then throws. Volt then undoes the theme and draws its own interface. */
export default defineTheme({
    activate(theme) {
        theme.parts.replace('core.toolbar', SampleToolbar);
        throw new Error('faultthrow: activate() always fails');
    }
});
