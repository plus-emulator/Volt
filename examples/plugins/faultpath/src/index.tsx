import { definePlugin } from 'volt-plugin-sdk';

export default definePlugin({
    activate(volt) {
        volt.toolbar.add({ id: 'faultpath.button', icon: volt.asset('icon.png'), label: 'Fault: path', onClick: () => {} });
    }
});
