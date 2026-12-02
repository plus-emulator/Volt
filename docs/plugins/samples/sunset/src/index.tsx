import { defineTheme } from 'volt-plugin-sdk';
import { SunsetToolbar } from './SunsetToolbar';
import './style.css';

export default defineTheme({
    activate(theme) {
        theme.parts.replace('core.toolbar', SunsetToolbar);
    }
});
