import { defineTheme } from 'volt-plugin-sdk';
import { SampleNavigator } from '../../sample/src/SampleNavigator';

/** The sample theme with a toolbar that throws while it draws. Volt then draws its own toolbar. */
const BrokenToolbar = (): never => {
    throw new Error('faulttoolbar: this toolbar always fails');
};

export default defineTheme({
    activate(theme) {
        theme.parts.replace('core.toolbar', BrokenToolbar);
        theme.parts.replace('core.navigator', SampleNavigator);
    }
});
