import { useState } from 'react';
import {
    AvatarImage,
    BadgeImage,
    Button,
    Checkbox,
    Column,
    CurrencyIcon,
    definePlugin,
    Dropdown,
    Flex,
    FormGroup,
    FurniImage,
    Grid,
    LoadingSpinner,
    PetImage,
    ScrollArea,
    Slider,
    Tabs,
    Text,
    WiredNumberField,
    Window
} from 'volt-plugin-sdk';
import type { PluginEventName, PluginHandle, VoltPluginApi } from 'volt-plugin-sdk';

type Tab = 'state' | 'parts' | 'events';
type Colour = 'blue' | 'green' | 'red';

const COLOURS: Record<Colour, string> = { blue: '#1e6fa8', green: '#2e7d32', red: '#b71c1c' };
const EVENTS: PluginEventName[] = [
    'room.entered',
    'room.left',
    'avatar.clicked',
    'furni.clicked',
    'chat.received',
    'purse.changed',
    'avatar.joined',
    'avatar.left',
    'furni.placed',
    'furni.removed'
];

/**
 * Every extension point of plugin API 1.9 in one plugin. Messages need a server part, so the battle pass shows them.
 * Each step writes a console line that starts with [extras].
 */
export default definePlugin({
    activate(volt: VoltPluginApi) {
        const log = (line: string, value?: unknown) => console.info(`[extras] ${line}`, value === undefined ? '' : JSON.stringify(value));
        const events = volt.store<string[]>([]);
        const clock = volt.store(new Date().toLocaleTimeString());
        const toolbarButton = volt.toolbar.add({
            id: 'extras.button',
            icon: volt.asset('img/icon.png'),
            label: 'extras.title',
            order: 50,
            onClick: () => volt.windows.toggle('extras.main')
        });
        const remember = (line: string) => {
            events.set((list) => [...list, line].slice(-10));
            toolbarButton.setBadge(events.get().length);
        };

        log(`activate ${volt.id} ${volt.version}`);
        volt.styles.add('.extras-note { color: #1e6fa8; font-style: italic; }');
        volt.styles.add('.extras-avatar-tag { background: #1e6fa8; color: #fff; font: 11px Ubuntu, sans-serif; padding: 1px 6px; border-radius: 4px; white-space: nowrap; }');
        volt.storage.set('starts', volt.storage.get('starts', 0) + 1);
        volt.timers.every(1000, () => clock.set(new Date().toLocaleTimeString()));
        volt.timers.after(2000, () => log('a timer after 2 seconds'));
        volt.links.register('extras/open', (link) => {
            log('link', link);
            volt.windows.open('extras.main');
        });
        // A server box with its own editor names `extras.editor` as its component.
        volt.wired.registerEditor('extras.editor', ({ values, change }) => (
            <WiredNumberField label="Extras: a number" value={values.numbers[0] ?? 0} min={0} max={10} onChange={(value) => change({ numbers: [value] })} />
        ));

        for (const name of EVENTS)
            volt.events.on(name, (value) => {
                log(`event ${name}`, value);
                remember(`${name} ${JSON.stringify(value)}`);
            });

        volt.menus.add({ id: 'extras.user', menu: 'user', label: 'extras.menu.user', onClick: (target) => {
            log('menu user', target);
            volt.notifications.bubble({ message: `You waved at ${target.name} (user ${target.userId}).`, image: volt.asset('img/icon.png') });
        } });
        volt.menus.add({ id: 'extras.own', menu: 'own-avatar', label: 'extras.menu.own', onClick: (target) => {
            log('menu own-avatar', target);
            volt.notifications.bubble({ message: `This is you: ${target.name}, motto "${target.motto}".` });
        } });
        volt.menus.add({ id: 'extras.pet', menu: 'pet', label: 'extras.menu.pet', onClick: (target) => {
            log('menu pet', target);
            volt.notifications.bubble({ message: `${target.name} is a pet of ${target.ownerName}.` });
        } });
        volt.menus.add({ id: 'extras.bot', menu: 'bot', label: 'extras.menu.bot', onClick: (target) => {
            log('menu bot', target);
            volt.notifications.bubble({ message: `${target.name} is a bot (${target.isRentable ? 'rentable' : 'normal'}).` });
        } });
        volt.menus.add({ id: 'extras.furni', menu: 'furni-infostand', label: 'extras.menu.furni', onClick: (target) => {
            log('menu furni', target);
            volt.notifications.bubble({ message: `${target.name || 'This furni'} has the type ${target.typeId}.` });
        } });
        volt.menus.add({ id: 'extras.me', menu: 'me', label: 'extras.menu.me', icon: volt.asset('img/icon.png'), onClick: (target) => {
            log('menu me', target);
            volt.windows.open('extras.main');
        } });

        // The info stand buttons, and the menus of the inventory, the friend list, the chat history and the navigator.
        const tell = (where: string, target: { name: string }) => {
            log(`menu ${where}`, target);
            volt.notifications.bubble({ message: `${where}: ${target.name}` });
        };

        volt.menus.add({ id: 'extras.user-infostand', menu: 'user-infostand', label: 'extras.menu.stand', onClick: (target) => tell('user info stand', target) });
        volt.menus.add({ id: 'extras.own-infostand', menu: 'own-avatar-infostand', label: 'extras.menu.stand', onClick: (target) => tell('own info stand', target) });
        volt.menus.add({ id: 'extras.pet-infostand', menu: 'pet-infostand', label: 'extras.menu.stand', onClick: (target) => tell('pet info stand', target) });
        volt.menus.add({ id: 'extras.bot-infostand', menu: 'bot-infostand', label: 'extras.menu.stand', onClick: (target) => tell('bot info stand', target) });
        volt.menus.add({ id: 'extras.inventory', menu: 'inventory-furni', label: 'extras.menu.inventory', onClick: (target) => tell(`inventory x${target.count}`, target) });
        volt.menus.add({ id: 'extras.friend', menu: 'friend', label: 'extras.menu.friend', onClick: (target) => tell(target.isOnline ? 'online friend' : 'friend', target) });
        volt.menus.add({ id: 'extras.chat-name', menu: 'chat-name', label: 'extras.menu.chat', onClick: (target) => tell('chat name', target) });
        volt.menus.add({ id: 'extras.room-menu', menu: 'navigator-room', label: 'extras.menu.room', onClick: (target) => tell(`room ${target.roomId}`, target) });
        volt.menus.add({ id: 'extras.variable', menu: 'wired-variable', label: 'extras.menu.variable', onClick: (target) => tell(`${target.holder} variable`, target) });

        volt.roomTools.add({ id: 'extras.tool', icon: volt.asset('img/icon.png'), label: 'extras.tool', onClick: () => {
            log('room tool');
            volt.windows.toggle('extras.main');
        } });

        let tilePick: PluginHandle | null = null;

        volt.roomTools.add({ id: 'extras.tile', icon: volt.asset('img/icon.png'), label: 'extras.tile', onClick: () => {
            tilePick?.remove();
            tilePick = tilePick ? null : volt.roomTools.onTileSelect((tile) => {
                log('tile', tile);
                remember(`tile ${tile.x}, ${tile.y}`);
            });
            log(tilePick ? 'tile pick on' : 'tile pick off');
        } });

        volt.chat.registerCommand(':extras-roll', (args) => {
            const sides = Math.max(2, Number(args[0]) || 6);
            const roll = 1 + Math.floor(Math.random() * sides);

            log('command :extras-roll', { sides, roll });
            volt.notifications.bubble({ message: `You rolled ${roll} of ${sides}.` });
        });
        volt.chat.registerCommand(':extras-fail', () => {
            throw new Error('extras fails on purpose in :extras-fail');
        });
        volt.chat.registerCommand(':extras-alert', (args) => {
            log('command :extras-alert');
            volt.notifications.alert({ title: volt.text('extras.title'), message: args.join(' ') || '<b>This is plain text.</b>', link: 'help/show', linkText: 'Help & more' });
        });

        volt.settings.addTab({
            id: 'extras.settings',
            label: 'extras.settings',
            component: () => {
                const hooks = volt.settings.use('hooks', true);
                const help = volt.settings.use('help', true);
                const menus = volt.settings.use('menus', false);
                const size = volt.settings.use('size', 1);
                const colour = volt.settings.use<Colour>('colour', 'blue');

                return (
                    <Column gap={2}>
                        <Checkbox checked={hooks} label={volt.text('extras.settings.hooks')} onChange={(value) => volt.settings.set('hooks', value)} />
                        <Checkbox checked={help} label={volt.text('extras.settings.help')} onChange={(value) => volt.settings.set('help', value)} />
                        <Checkbox checked={menus} label={volt.text('extras.settings.menus')} onChange={(value) => volt.settings.set('menus', value)} />
                        <FormGroup label={volt.text('extras.settings.size')}>
                            <Slider min={1} max={3} value={size} onChange={(value) => volt.settings.set('size', value)} />
                        </FormGroup>
                        <FormGroup label={volt.text('extras.settings.colour')}>
                            <Dropdown<Colour>
                                options={[
                                    { value: 'blue', label: 'Blue' },
                                    { value: 'green', label: 'Green' },
                                    { value: 'red', label: 'Red' }
                                ]}
                                value={colour}
                                onChange={(value) => volt.settings.set('colour', value)}
                            />
                        </FormGroup>
                    </Column>
                );
            }
        });

        volt.screen.add({
            id: 'extras.purse',
            place: 'purse',
            component: () => {
                const { credits, points } = volt.state.currencies.use();
                const size = volt.settings.use('size', 1);

                return (
                    <div style={{ background: '#fff', border: '1px solid #000', borderRadius: 4, padding: 4 * size, display: 'flex', gap: 6, alignItems: 'center' }}>
                        <Text small>Extras</Text>
                        <CurrencyIcon type={-1} />
                        <Text small>{credits}</Text>
                        <CurrencyIcon type={0} />
                        <Text small>{points[0] ?? 0}</Text>
                    </div>
                );
            }
        });
        volt.screen.add({
            id: 'extras.room',
            place: 'room',
            component: () => {
                const room = volt.state.room.use();
                const colour = volt.settings.use<Colour>('colour', 'blue');

                return (
                    <div style={{ background: COLOURS[colour] ?? COLOURS.blue, color: '#fff', borderRadius: 4, padding: '4px 8px', font: '12px Ubuntu, sans-serif' }}>
                        {room ? `Extras: room ${room.roomId} "${room.name}" of ${room.ownerName || '?'}` : 'Extras: no room'}
                    </div>
                );
            }
        });
        for (const place of ['user-infostand', 'own-avatar-infostand', 'pet-infostand', 'bot-infostand', 'furni-infostand'] as const) {
            volt.screen.add({
                id: `extras.${place}`,
                place,
                component: ({ target }: { target: { name: string } }) => <div className="extras-stand-tag">{volt.text('extras.stand.tag', { name: target.name })}</div>
            });
        }

        volt.screen.add({
            id: 'extras.avatar',
            place: 'avatar',
            component: ({ target }) => (target.kind === 'pet' ? null : <div className="extras-avatar-tag">{volt.text('extras.avatar.tag', { name: target.name })}</div>)
        });

        volt.screen.add({
            id: 'extras.chat-field',
            place: 'chat-field',
            component: () => {
                const { text, focused } = volt.chat.field.use();

                return focused && text.startsWith(':extras') ? <div className="extras-avatar-tag">{volt.text('extras.chat.hint')}</div> : null;
            }
        });
        volt.screen.add({
            id: 'extras.messenger',
            place: 'messenger',
            component: ({ friendId, text }) => (text ? <div className="extras-avatar-tag">{volt.text('extras.messenger.tag', { count: text.length, friend: friendId })}</div> : null)
        });

        volt.screen.add({
            id: 'extras.hotel',
            place: 'hotel-view',
            component: () => {
                const player = volt.state.player.use();

                if (!player) return <LoadingSpinner />;

                return (
                    <div style={{ background: '#ffffffd0', borderRadius: 6, padding: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <AvatarImage figure={player.figure} gender={player.gender === 'F' ? 'F' : 'M'} headOnly />
                        <Text bold>{`Extras: welcome, ${player.name}`}</Text>
                    </div>
                );
            }
        });

        volt.hooks.on('chat.send', (chat) => {
            log('hook chat.send', chat);

            if (!volt.settings.get('hooks', true)) return;

            if (chat.text.includes('secret')) {
                log('hook chat.send cancels the line');
                return false;
            }

            if (chat.text.includes('lol')) return { text: chat.text.replaceAll('lol', 'laughing out loud') };
        });
        volt.hooks.on('link.open', ({ link }) => {
            if (link !== 'help/show' || !volt.settings.get('help', true)) return;

            log('hook link.open takes over', link);
            volt.windows.open('extras.help');
            return false;
        });
        volt.hooks.on('menu.open', ({ menu, target }) => {
            log('hook menu.open', { menu, target });

            if (menu === 'bot' && volt.settings.get('menus', false)) {
                log('hook menu.open cancels the bot menu');
                return false;
            }
        });
        volt.hooks.on('notification.show', (notification) => {
            log('hook notification.show', notification);

            if (notification.message.includes('change me')) return { message: 'A hook changed this bubble.' };
        });

        volt.windows.register('extras.help', () => (
            <Window title={volt.text('extras.help.title')} width={260}>
                <Text>{volt.text('extras.help.text')}</Text>
            </Window>
        ));

        const StateTab = () => {
            const player = volt.state.player.use();
            const permissions = volt.state.permissions.use();
            const room = volt.state.room.use();
            const currencies = volt.state.currencies.use();
            const inventory = volt.state.inventory.use();
            const firstFurni = inventory.furni[0];
            const furni = firstFurni ? volt.gameData.furni(firstFurni.typeId, firstFurni.kind) : null;
            const badgeCode = inventory.badges[0] ?? 'ADM';
            const badge = volt.gameData.badge(badgeCode);
            const credits = volt.gameData.currency(-1);

            return (
                <Column gap={1}>
                    <Text>{`Player: ${player ? `${player.name} (${player.userId}), club ${player.clubLevel}` : '-'}`}</Text>
                    <Text>{`Permissions: ${permissions.length} (${permissions.slice(0, 3).join(', ')}${permissions.length > 3 ? ', ...' : ''})`}</Text>
                    <Text>{`Room: ${room ? `${room.roomId} "${room.name}", owner ${room.ownerName}, controller ${room.controllerLevel}` : '-'}`}</Text>
                    <Text>{`Currencies: ${currencies.credits} credits, ${JSON.stringify(currencies.points)}`}</Text>
                    <Text>{`Inventory: ${inventory.loaded ? `${inventory.furni.length} kinds of furni, ${inventory.badges.length} badges` : 'loading'}`}</Text>
                    <Text>{`Config hotel.name: ${volt.state.config('hotel.name', '-')}`}</Text>
                    <Text bold>Game data</Text>
                    <Text>{`Furni: ${furni ? `${furni.name} (${furni.className})` : '-'}`}</Text>
                    <Text>{`Badge ${badge.code}: ${badge.name}`}</Text>
                    <Text>{`Currency -1: ${credits.name}`}</Text>
                    <Text bold>Dialogs, links and storage</Text>
                    <Text>{`Started ${volt.storage.get('starts', 0)} times in this browser. The time is ${clock.use()}.`}</Text>
                    <span className="extras-note">{'This line has the CSS of the plugin.'}</span>
                    <Flex gap={2}>
                        <Button onClick={async () => log('confirm', await volt.dialogs.confirm({ title: 'Extras', message: 'Do you like this plugin?' }))}>Confirm</Button>
                        <Button onClick={async () => log('prompt', await volt.dialogs.prompt({ title: 'Extras', message: 'Your name?', value: player?.name ?? '' }))}>Prompt</Button>
                        <Button onClick={() => volt.dialogs.alert({ title: 'Extras', message: 'A notice of a plugin.' })}>Notice</Button>
                        <Button onClick={() => volt.links.open('navigator/toggle')}>Navigator</Button>
                    </Flex>
                    <Flex gap={2}>
                        <Button onClick={() => volt.notifications.bubble({ message: 'change me' })}>Bubble</Button>
                        <Button onClick={() => volt.notifications.alert({ title: 'Extras', message: 'An alert of a plugin. <i>No HTML here.</i>' })}>Alert</Button>
                        <Button onClick={() => volt.sounds.play('credits')}>Hotel sound</Button>
                        <Button onClick={() => volt.sounds.playFile('sounds/ding.wav')}>Own sound</Button>
                    </Flex>
                </Column>
            );
        };

        const PartsTab = () => {
            const [colour, setColour] = useState<Colour>('green');
            const [size, setSize] = useState(40);
            const inventory = volt.state.inventory.use();
            const firstFurni = inventory.furni[0];

            return (
                <Column gap={2}>
                    <FormGroup label="Dropdown and Slider">
                        <Flex gap={2}>
                            <Dropdown<Colour>
                                options={[
                                    { value: 'blue', label: 'Blue' },
                                    { value: 'green', label: 'Green' },
                                    { value: 'red', label: 'Red' }
                                ]}
                                value={colour}
                                onChange={setColour}
                            />
                            <Slider min={10} max={100} value={size} onChange={setSize} />
                            <Text>{`${colour}, ${size}`}</Text>
                        </Flex>
                    </FormGroup>
                    <FormGroup label="Grid of images">
                        <Grid columns={5} gap={1}>
                            <AvatarImage figure={volt.state.player.get()?.figure ?? ''} headOnly />
                            {firstFurni ? <FurniImage typeId={firstFurni.typeId} kind={firstFurni.kind} /> : <LoadingSpinner />}
                            <BadgeImage code={inventory.badges[0] ?? 'ADM'} />
                            <PetImage typeId={0} paletteId={0} color={0xffffff} headOnly />
                            <CurrencyIcon type={5} big />
                        </Grid>
                    </FormGroup>
                </Column>
            );
        };

        const EventsTab = () => (
            <ScrollArea height={160}>
                {events.use().map((line, index) => (
                    <Text key={index} small>
                        {line}
                    </Text>
                ))}
            </ScrollArea>
        );

        volt.windows.register('extras.main', () => {
            const [tab, setTab] = useState<Tab>('state');

            return (
                <Window title={volt.text('extras.title')} width={430}>
                    <Tabs
                        active={tab}
                        tabs={[
                            { id: 'state', label: volt.text('extras.tab.state') },
                            { id: 'parts', label: volt.text('extras.tab.parts') },
                            { id: 'events', label: volt.text('extras.tab.events'), count: events.use().length }
                        ]}
                        onChange={(id) => setTab(id as Tab)}
                    />
                    {tab === 'state' && <StateTab />}
                    {tab === 'parts' && <PartsTab />}
                    {tab === 'events' && <EventsTab />}
                </Window>
            );
        });

        log('activate is done');
    }
});
