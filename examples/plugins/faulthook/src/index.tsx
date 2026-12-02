import { definePlugin } from 'volt-plugin-sdk';

/** A `chat.send` hook that throws each time. Volt sends the line anyway and stops the plugin after three errors. */
export default definePlugin({
    activate(volt) {
        let calls = 0;

        volt.hooks.on('chat.send', (chat) => {
            calls++;
            console.info(`[faulthook] chat.send hook call ${calls} for "${chat.text}"`);
            throw new Error(`faulthook throws in its chat.send hook (call ${calls})`);
        });
    }
});
