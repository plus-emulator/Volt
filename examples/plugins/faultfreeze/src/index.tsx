import { definePlugin } from 'volt-plugin-sdk';

let spins = 0;

while (spins >= 0) spins++;

export default definePlugin({
    activate(volt) {
        volt.toolbar.add({ id: 'faultfreeze.button', icon: volt.asset('icon.png'), label: 'Fault: freeze', onClick: () => {} });
    }
});
