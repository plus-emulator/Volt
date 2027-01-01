import { useState } from 'react';
import { Button, Checkbox, Column, definePlugin, FurniImage, Text, WiredNumberField, Window } from 'volt-plugin-sdk';
import type { PluginHandle, VoltPluginApi } from 'volt-plugin-sdk';

const windowsAndToolbar = (volt: VoltPluginApi) => {
    // #region windows
    volt.windows.register('tour.main', () => {
        const [count, setCount] = useState(0);

        return (
            <Window title={volt.text('tour.title')} width={300}>
                <Column gap={2}>
                    <Text>{`Clicks: ${count}`}</Text>
                    <Button onClick={() => setCount(count + 1)}>Click</Button>
                </Column>
            </Window>
        );
    });
    // #endregion windows

    // #region toolbar
    const button = volt.toolbar.add({
        id: 'tour.button',
        icon: volt.asset('img/icon.png'),
        label: 'tour.title',
        order: 10,
        onClick: () => volt.windows.toggle('tour.main')
    });

    button.setBadge(3);
    // #endregion toolbar
};

const dialogs = async (volt: VoltPluginApi) => {
    // #region dialogs
    if (await volt.dialogs.confirm({ title: 'Tour', message: 'Do you want a name?' })) {
        const name = await volt.dialogs.prompt({ title: 'Tour', message: 'Your name?', maxLength: 20 });

        await volt.dialogs.alert({ title: 'Tour', message: name ? `Hello ${name}` : 'No name.' });
    }
    // #endregion dialogs
};

const links = (volt: VoltPluginApi) => {
    // #region links
    volt.links.register('tour/open', () => volt.windows.open('tour.main'));
    volt.links.open('navigator/toggle');
    // #endregion links
};

const textsFilesAndCss = (volt: VoltPluginApi) => {
    // #region texts
    const greeting = volt.text('tour.hello', { name: 'Ann' });
    const icon = volt.asset('img/icon.png');

    volt.styles.add('.tour-big { font-size: 16px; }');
    volt.styles.load('tour.css');
    // #endregion texts

    return { greeting, icon };
};

const storageAndTimers = (volt: VoltPluginApi) => {
    // #region storage
    const visits = volt.storage.get('visits', 0) + 1;

    volt.storage.set('visits', visits);
    // #endregion storage

    // #region timers
    const timer = volt.timers.every(60_000, () => console.info('[tour] one more minute'));

    volt.timers.after(5_000, () => timer.cancel());
    // #endregion timers
};

const menusAndTools = (volt: VoltPluginApi) => {
    // #region menus
    volt.menus.add({
        id: 'tour.wave',
        menu: 'user',
        label: 'tour.wave',
        isVisible: (user) => user.userId > 0,
        onClick: (user) => volt.notifications.bubble({ message: `You wave at ${user.name}.` })
    });
    // #endregion menus

    // #region menus-infostand
    volt.menus.add({
        id: 'tour.profile',
        menu: 'user-infostand',
        label: 'tour.profile',
        onClick: (user) => volt.links.open(`tour/profile/${user.userId}`)
    });
    volt.menus.add({ id: 'tour.copy', menu: 'furni-infostand', label: 'tour.copy', onClick: (furni) => navigator.clipboard.writeText(furni.name) });
    // #endregion menus-infostand

    // #region menus-lists
    volt.menus.add({ id: 'tour.gift', menu: 'friend', label: 'tour.gift', isVisible: (friend) => friend.isOnline, onClick: (friend) => volt.links.open(`tour/gift/${friend.userId}`) });
    volt.menus.add({ id: 'tour.price', menu: 'inventory-furni', label: 'tour.price', onClick: (furni) => volt.links.open(`tour/price/${furni.typeId}`) });
    volt.menus.add({ id: 'tour.report', menu: 'chat-name', label: 'tour.report', isVisible: (sender) => sender.userId > 0, onClick: (sender) => volt.links.open(`tour/report/${sender.userId}`) });
    volt.menus.add({ id: 'tour.rate', menu: 'navigator-room', label: 'tour.rate', onClick: (room) => volt.links.open(`tour/rate/${room.roomId}`) });
    // #endregion menus-lists

    // #region room-tools
    volt.roomTools.add({ id: 'tour.tool', icon: volt.asset('img/icon.png'), label: 'tour.tool', onClick: () => volt.windows.open('tour.main') });
    // #endregion room-tools

    // #region room-tools-tile
    let tilePick: PluginHandle | null = null;

    volt.roomTools.add({
        id: 'tour.measure',
        icon: volt.asset('img/icon.png'),
        label: 'tour.measure',
        onClick: () => {
            if (tilePick) {
                tilePick.remove();
                tilePick = null;
                return;
            }

            tilePick = volt.roomTools.onTileSelect(({ x, y }) => volt.notifications.bubble({ message: `Tile ${x}, ${y}` }));
        }
    });
    // #endregion room-tools-tile

    // #region chat
    volt.chat.registerCommand(':tour-roll', (args) => {
        const sides = Number(args[0]) || 6;

        volt.notifications.bubble({ message: `You rolled ${1 + Math.floor(Math.random() * sides)}.` });
    });
    // #endregion chat
};

const settingsAndScreen = (volt: VoltPluginApi) => {
    // #region settings
    volt.settings.addTab({
        id: 'tour.settings',
        label: 'tour.settings',
        component: () => {
            const isLoud = volt.settings.use('loud', false);

            return <Checkbox checked={isLoud} label="Loud sounds" onChange={(value) => volt.settings.set('loud', value)} />;
        }
    });
    // #endregion settings

    // #region screen
    volt.screen.add({
        id: 'tour.purse',
        place: 'purse',
        component: () => {
            const { credits } = volt.state.currencies.use();

            return <Text small>{`Credits: ${credits}`}</Text>;
        }
    });
    // #endregion screen

    // #region screen-infostand
    volt.screen.add({
        id: 'tour.level',
        place: 'user-infostand',
        component: ({ target }) => <div className="tour-level">{volt.text('tour.level', { name: target.name })}</div>
    });
    // #endregion screen-infostand

    // #region chat-field
    volt.chat.field.onKey((key) => {
        if (key.key !== 'Tab' || !key.text.startsWith(':tour-r') || key.text.includes(' ')) return false;

        volt.chat.field.setText(':tour-roll ');
        return true;
    });

    volt.screen.add({
        id: 'tour.hint',
        place: 'chat-field',
        component: () => {
            const { text, focused } = volt.chat.field.use();

            return focused && text.startsWith(':tour') ? <Text small>{volt.text('tour.hint')}</Text> : null;
        }
    });
    // #endregion chat-field

    // #region screen-avatar
    volt.screen.add({
        id: 'tour.tag',
        place: 'avatar',
        component: ({ target }) => (target.kind === 'user' ? <div className="tour-tag">{target.isOwn ? 'You' : target.name}</div> : null)
    });
    // #endregion screen-avatar
};

const notificationsAndSounds = (volt: VoltPluginApi) => {
    // #region notifications
    volt.notifications.bubble({ message: 'Welcome to the tour.', image: volt.asset('img/icon.png'), link: 'tour/open' });
    volt.notifications.alert({ title: 'Tour', message: 'This is an alert.', link: 'tour/open', linkText: 'Open' });
    // #endregion notifications

    // #region sounds
    volt.sounds.play('credits');
    volt.sounds.playFile('sounds/ding.wav');
    // #endregion sounds
};

const stateAndGameData = (volt: VoltPluginApi) => {
    // #region state
    const RoomName = () => {
        const room = volt.state.room.use();

        return <Text>{room ? room.name : 'Not in a room'}</Text>;
    };
    const player = volt.state.player.get();
    const isStaff = volt.state.permissions.get().includes('moderation.tool');
    const hotelName = volt.state.config('hotel.name', 'Hotel');
    // #endregion state

    // #region game-data
    const Reward = ({ typeId }: { typeId: number }) => {
        const furni = volt.gameData.furni(typeId);

        return (
            <Column gap={1}>
                <FurniImage typeId={typeId} />
                <Text>{furni?.name ?? 'Unknown furni'}</Text>
            </Column>
        );
    };
    const badgeName = volt.gameData.badge('ADM').name;
    // #endregion game-data

    // #region hotel-texts
    const ownWords: Record<string, string> = { Friends: 'Buddies', Inventory: 'My things' };

    volt.hotelTexts.onMissing((texts) => {
        const known = texts.filter((text) => Object.hasOwn(ownWords, text));

        volt.hotelTexts.replace(Object.fromEntries(known.map((text) => [text, ownWords[text]])));
    });
    // #endregion hotel-texts

    return { RoomName, Reward, player, isStaff, hotelName, badgeName };
};

const eventsAndHooks = (volt: VoltPluginApi) => {
    // #region events
    volt.events.on('room.entered', ({ roomId }) => console.info(`[tour] room ${roomId}`));
    volt.events.on('chat.received', (chat) => {
        if (chat.text.includes('tour')) volt.notifications.bubble({ message: `${chat.name} talks about the tour.` });
    });
    // #endregion events

    // #region chat-lines
    volt.events.on('chat.received', (chat) => {
        if (!chat.text.includes('brb')) return;

        volt.chat.lines.setText(chat.id, chat.text.replaceAll('brb', volt.text('tour.brb')));
    });
    // #endregion chat-lines

    // #region events-room
    volt.events.on('avatar.joined', (avatar) => console.info(`[tour] ${avatar.name} came in`));
    volt.events.on('avatar.left', (avatar) => console.info(`[tour] ${avatar.name} went out`));
    volt.events.on('furni.placed', (furni) => console.info(`[tour] ${furni.name} was placed`));
    volt.events.on('furni.removed', (furni) => console.info(`[tour] ${furni.name} was removed`));
    // #endregion events-room

    // #region hooks
    volt.hooks.on('chat.send', (chat) => {
        if (chat.text.includes('password')) return false;

        return { text: chat.text.replaceAll(':)', '(smile)') };
    });
    // #endregion hooks
};

const wired = (volt: VoltPluginApi) => {
    // #region wired
    volt.wired.registerEditor('tour.points', ({ values, change }) => (
        <WiredNumberField label="Points" value={values.numbers[0] ?? 1} min={1} max={100} onChange={(points) => change({ numbers: [points] })} />
    ));
    // #endregion wired
};

export default definePlugin({
    activate(volt) {
        windowsAndToolbar(volt);
        links(volt);
        textsFilesAndCss(volt);
        storageAndTimers(volt);
        menusAndTools(volt);
        settingsAndScreen(volt);
        notificationsAndSounds(volt);
        stateAndGameData(volt);
        eventsAndHooks(volt);
        wired(volt);
        volt.chat.registerCommand(':tour-dialogs', () => void dialogs(volt));
    }
});
