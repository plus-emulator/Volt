import { definePlugin } from 'volt-plugin-sdk';

export default definePlugin({
    activate(volt) {
        volt.toolbar.add({ id: 'faulttexts.button', icon: volt.asset('icon.png'), label: 'Fault: texts', onClick: () => {} });
    }
});
