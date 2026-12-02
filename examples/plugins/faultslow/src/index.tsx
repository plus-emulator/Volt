import { definePlugin } from 'volt-plugin-sdk';

/** A `link.open` hook that never answers. Volt opens the link after the time limit, and each time counts as an error. */
export default definePlugin({
    activate(volt) {
        volt.hooks.on('link.open', ({ link }) => {
            console.info(`[faultslow] link.open hook got ${link} and never answers`);

            return new Promise<void>(() => {});
        });
    }
});
