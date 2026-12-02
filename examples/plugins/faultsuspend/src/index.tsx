import { use } from 'react';
import { definePlugin, Window } from 'volt-plugin-sdk';

const neverReady = new Promise<never>(() => {});

const Waiting = () => {
    use(neverReady);

    return null;
};

export default definePlugin({
    activate(volt) {
        volt.toolbar.add({ id: 'faultsuspend.button', icon: volt.asset('icon.png'), label: 'Fault: suspend', onClick: () => volt.windows.toggle('faultsuspend.main') });
        volt.windows.register('faultsuspend.main', () => (
            <Window title="Fault: suspend">
                <Waiting />
            </Window>
        ));
        volt.windows.open('faultsuspend.main');

        return neverReady;
    }
});
