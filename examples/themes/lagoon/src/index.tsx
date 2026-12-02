import { defineTheme } from 'volt-plugin-sdk';
import { LagoonSettings } from './LagoonSettings';
import { LagoonToolbar } from './LagoonToolbar';

/** Level 4 of the lagoon theme: it replaces the toolbar and the settings window. Every other part stays the one of Volt. */
export default defineTheme({
    activate(theme) {
        theme.parts.replace('core.toolbar', LagoonToolbar);
        theme.parts.replace('core.user-settings', LagoonSettings);
    }
});
