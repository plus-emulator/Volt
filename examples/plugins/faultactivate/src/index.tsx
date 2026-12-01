import { definePlugin } from 'volt-plugin-sdk';

export default definePlugin({
    activate(volt) {
        volt.toolbar.add({ id: 'faultactivate.button', icon: volt.asset('icon.png'), label: 'Fault: activate', onClick: () => {} });

        throw new Error('faultactivate throws in activate()');
    }
});
