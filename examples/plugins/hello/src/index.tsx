import { useState } from 'react';
import { Button, definePlugin, ProgressBar, Text, Window } from 'volt-plugin-sdk';
import { GetRoomSessionManager } from 'volt-plugin-sdk/renderer';
import { useSessionInfo } from 'volt-plugin-sdk/volt';

const MAX_CLICKS = 10;

export default definePlugin({
    activate(volt) {
        const totalClicks = volt.store(0);
        const button = volt.toolbar.add({
            id: 'hello.button',
            icon: volt.asset('icon.png'),
            label: 'hello.title',
            onClick: () => volt.windows.toggle('hello.main')
        });

        button.setBadge(1);

        volt.windows.register('hello.main', () => {
            const [clicks, setClicks] = useState(0);
            const total = totalClicks.use();
            const { userInfo } = useSessionInfo();
            const roomId = GetRoomSessionManager().getActiveRoomSessionSnapshot()?.roomId;

            const click = () => {
                const next = Math.min(MAX_CLICKS, clicks + 1);

                setClicks(next);
                totalClicks.set((value) => value + 1);
                button.setBadge(totalClicks.get());
            };

            return (
                <Window title={volt.text('hello.title')} width={260}>
                    <Text bold>{volt.text('hello.count', { count: clicks })}</Text>
                    <ProgressBar value={clicks} max={MAX_CLICKS} text={`${clicks} / ${MAX_CLICKS}`} />
                    <Button onClick={click}>{volt.text('hello.add')}</Button>
                    <Text>{volt.text('hello.total', { total })}</Text>
                    <Text>{volt.text('hello.player', { name: userInfo?.username ?? '-' })}</Text>
                    <Text>{volt.text('hello.room', { room: roomId ?? 'hotel view' })}</Text>
                </Window>
            );
        });
    }
});
