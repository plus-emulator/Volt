import { useState } from 'react';
import { Button, Checkbox, Column, definePlugin, Flex, Input, ProgressBar, ScrollArea, Tabs, Text, Window } from 'volt-plugin-sdk';

type Tab = 'main' | 'dialogs' | 'storage';

export default definePlugin({
    activate(volt) {
        const visits = volt.storage.get<number>('visits', 0) + 1;
        const seconds = volt.store(0);
        const events = volt.store<string[]>([]);
        const savedNote = volt.store(volt.storage.get<string>('note', ''));
        const addEvent = (line: string) => events.set((list) => [...list, line].slice(-8));

        volt.storage.set('visits', visits);
        volt.styles.add("[data-volt-plugin='showcase'] .volt-card-header-shell { filter: hue-rotate(160deg); }");

        const button = volt.toolbar.add({
            id: 'showcase.button',
            icon: volt.asset('img/icon.png'),
            label: 'showcase.title',
            onClick: () => volt.windows.toggle('showcase.main')
        });

        button.setBadge(visits);
        volt.timers.every(1000, () => seconds.set((value) => value + 1));
        volt.timers.after(2000, () => addEvent(volt.text('showcase.after')));
        volt.links.register('showcase/open', (link) => {
            volt.windows.open('showcase.main');
            addEvent(`link: ${link}`);
        });

        const MainTab = () => {
            const count = seconds.use();

            return (
                <Column gap={2}>
                    <Text bold>{volt.text('showcase.visits', { visits })}</Text>
                    <Text>{volt.text('showcase.seconds', { seconds: count })}</Text>
                    <ProgressBar value={count % 10} max={10} text={`${count % 10} / 10`} />
                    <Flex gap={2}>
                        <Button onClick={() => volt.links.open('navigator/toggle')}>{volt.text('showcase.navigator')}</Button>
                        <Button variant="secondary" onClick={() => volt.links.open('showcase/open/again')}>
                            {volt.text('showcase.link')}
                        </Button>
                    </Flex>
                </Column>
            );
        };

        const DialogsTab = () => (
            <Flex gap={2}>
                <Button
                    onClick={async () => addEvent(`confirm: ${await volt.dialogs.confirm({ title: volt.text('showcase.title'), message: volt.text('showcase.confirm.message') })}`)}
                >
                    {volt.text('showcase.confirm')}
                </Button>
                <Button
                    onClick={async () => {
                        await volt.dialogs.alert({ title: volt.text('showcase.title'), message: volt.text('showcase.alert.message') });
                        addEvent('alert: closed');
                    }}
                >
                    {volt.text('showcase.alert')}
                </Button>
                <Button
                    onClick={async () =>
                        addEvent(`prompt: ${await volt.dialogs.prompt({ title: volt.text('showcase.title'), message: volt.text('showcase.prompt.message'), value: 'Lobby' })}`)
                    }
                >
                    {volt.text('showcase.prompt')}
                </Button>
            </Flex>
        );

        const StorageTab = () => {
            const saved = savedNote.use();
            const [note, setNote] = useState(saved);
            const [loud, setLoud] = useState(false);

            return (
                <Column gap={2}>
                    <Text>{volt.text('showcase.note')}</Text>
                    <Input value={note} maxLength={40} onChange={setNote} />
                    <Checkbox checked={loud} label={volt.text('showcase.loud')} onChange={setLoud} />
                    <Button
                        onClick={() => {
                            volt.storage.set('note', note);
                            savedNote.set(note);
                        }}
                    >
                        {volt.text('showcase.save')}
                    </Button>
                    <Text bold>{volt.text('showcase.saved', { note: loud ? saved.toUpperCase() : saved })}</Text>
                </Column>
            );
        };

        volt.windows.register('showcase.main', () => {
            const [tab, setTab] = useState<Tab>('main');
            const list = events.use();

            return (
                <Window title={volt.text('showcase.title')} width={340}>
                    <Tabs
                        active={tab}
                        tabs={[
                            { id: 'main', label: volt.text('showcase.tab.main') },
                            { id: 'dialogs', label: volt.text('showcase.tab.dialogs'), count: list.length },
                            { id: 'storage', label: volt.text('showcase.tab.storage') }
                        ]}
                        onChange={(id) => setTab(id as Tab)}
                    />
                    {tab === 'main' && <MainTab />}
                    {tab === 'dialogs' && <DialogsTab />}
                    {tab === 'storage' && <StorageTab />}
                    <ScrollArea height={90}>
                        {list.map((line, index) => (
                            <Text key={index} small>
                                {line}
                            </Text>
                        ))}
                    </ScrollArea>
                </Window>
            );
        });
    }
});
