import { Button, Column, definePlugin, Text, Window } from 'volt-plugin-sdk';
import './style.css';

export default definePlugin({
    activate(volt) {
        const time = volt.store(new Date());

        volt.timers.every(1000, () => time.set(new Date()));

        volt.toolbar.add({
            id: 'clock.button',
            icon: volt.asset('img/icon.png'),
            label: 'clock.title',
            onClick: () => volt.windows.toggle('clock.main')
        });

        volt.windows.register('clock.main', () => {
            const now = time.use();

            return (
                <Window title={volt.text('clock.title')} width={260}>
                    <Column gap={2}>
                        <Text>{volt.text('clock.now', { time: now.toLocaleTimeString() })}</Text>
                        <div className="rounded bg-amber-100 p-2 text-center text-2xl text-amber-900">{now.toLocaleTimeString()}</div>
                        <Button onClick={() => volt.windows.close('clock.main')}>{volt.text('clock.close')}</Button>
                    </Column>
                </Window>
            );
        });
    }
});
