import { defineTheme } from 'volt-plugin-sdk';
import { SampleToolbar } from '../../sample/src/SampleToolbar';

/** Replaces the toolbar, then never finishes. Volt then undoes the theme and draws its own interface. */
export default defineTheme({
    async activate(theme) {
        console.info('[faulthang] activate runs');
        theme.parts.replace('core.toolbar', SampleToolbar);
        await new Promise<never>(() => {});
    }
});
