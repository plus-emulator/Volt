import { definePlugin } from 'volt-plugin-sdk';

export default definePlugin({
    activate(volt) {
        volt.toolbar.add({
            id: 'faultasync.button',
            icon: volt.asset('icon.png'),
            label: 'Fault: async',
            onClick: async () => {
                await Promise.resolve();
                throw new Error('faultasync rejects in its click handler');
            }
        });
    }
});
