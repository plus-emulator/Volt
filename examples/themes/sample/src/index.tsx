import { defineTheme } from 'volt-plugin-sdk';
import { SampleNavigator } from './SampleNavigator';
import { SampleToolbar } from './SampleToolbar';

export default defineTheme({
    activate(theme) {
        theme.parts.replace('core.toolbar', SampleToolbar);
        theme.parts.replace('core.navigator', SampleNavigator);
    }
});
