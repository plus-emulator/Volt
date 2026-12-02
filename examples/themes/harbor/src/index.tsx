import { defineTheme } from 'volt-plugin-sdk';
import { HarborRoot } from './HarborRoot';

/** Draws the whole interface itself and places single parts of Volt in it, such as the room and the inventory window. */
export default defineTheme({
    activate(theme) {
        theme.parts.replace('core.root', HarborRoot);
    }
});
