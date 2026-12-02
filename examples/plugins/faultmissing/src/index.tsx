import { definePlugin } from 'volt-plugin-sdk';

// plugin.json names texts/en.json, and the plugin folder has no such file.
export default definePlugin({
    activate(volt) {
        volt.toolbar.add({ id: 'faultmissing.button', icon: volt.asset('icon.png'), label: 'Fault: missing file', onClick: () => {} });
    }
});
