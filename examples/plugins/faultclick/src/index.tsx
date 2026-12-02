import { Button, definePlugin, Text, Window } from 'volt-plugin-sdk';

export default definePlugin({
    activate(volt) {
        const ticks = volt.store(0);
        const button = volt.toolbar.add({ id: 'faultclick.button', icon: volt.asset('icon.png'), label: 'Fault: click', onClick: () => volt.windows.toggle('faultclick.main') });

        volt.timers.every(1000, () => {
            ticks.set((value) => value + 1);
            button.setBadge(ticks.get());
            console.info(`[faultclick] tick ${ticks.get()}`);
        });

        volt.windows.register('faultclick.main', () => (
            <Window title="Fault: click" width={240}>
                <Text>{`The timer ran ${ticks.use()} times.`}</Text>
                <Button
                    variant="danger"
                    onClick={() => {
                        throw new Error('faultclick throws in its click handler');
                    }}
                >
                    Throw an error
                </Button>
            </Window>
        ));
        volt.windows.open('faultclick.main');
    }
});
