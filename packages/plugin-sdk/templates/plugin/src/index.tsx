import { Button, Column, definePlugin, Text, Window } from 'volt-plugin-sdk';
import './style.css';

export default definePlugin({
    activate(volt) {
        const clicks = volt.store(0);

        volt.toolbar.add({
            id: '__ID__.button',
            icon: volt.asset('img/icon.png'),
            label: '__ID__.title',
            onClick: () => volt.windows.toggle('__ID__.main')
        });

        volt.windows.register('__ID__.main', () => {
            const count = clicks.use();

            return (
                <Window title={volt.text('__ID__.title')} width={300}>
                    <Column gap={2}>
                        <Text>{volt.text('__ID__.hello', { count })}</Text>
                        <div className="rounded bg-sky-100 p-2 text-sky-900">{volt.text('__ID__.tailwind')}</div>
                        <Button onClick={() => clicks.set((value) => value + 1)}>{volt.text('__ID__.click')}</Button>
                    </Column>
                </Window>
            );
        });
    }
});
