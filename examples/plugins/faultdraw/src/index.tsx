import { definePlugin, Window } from 'volt-plugin-sdk';

const Broken = (): never => {
    throw new Error('faultdraw throws while it draws its window');
};

export default definePlugin({
    activate(volt) {
        volt.toolbar.add({ id: 'faultdraw.button', icon: volt.asset('icon.png'), label: 'Fault: draw', onClick: () => volt.windows.toggle('faultdraw.main') });
        volt.windows.register('faultdraw.main', () => (
            <Window title="Fault: draw">
                <Broken />
            </Window>
        ));
        volt.windows.open('faultdraw.main');
    }
});
