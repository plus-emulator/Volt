# Extension points

The `volt` object that `activate` gets is the stable API, version 1.2. This page shows each of its parts with a sample. All samples are from the sample plugin `docs/plugins/samples/tour`.

Rules for all parts:

- **Ids.** Every id starts with the plugin id and a dot, such as `tour.main`. Every link starts with the plugin id and a slash, such as `tour/open`. Two plugins cannot use the same id: Volt keeps the first one and reports the clash.
- **Order.** Where order matters, a lower `order` comes first. Equal numbers keep the order of the plugin ids.
- **Clean-up.** Volt writes down everything a plugin adds. When the plugin stops, Volt removes all of it. `deactivate()` is only for things the plugin made outside the API.
- **Guards.** Volt catches the errors of every handler that a plugin gives it. After 3 errors in one session, Volt stops the plugin. See [Limits and failures](limits.md).
- **Plain text.** A text that a plugin gives to Volt is shown as plain text, never as HTML.
- **The server decides.** A client plugin only shows things. Every action that gives or changes something goes to the [server part](messages.md), which checks it.

## Windows: `volt.windows`

`register` names a component that draws the window. Use `Window` as its outer part. The window has the normal Volt frame, can be dragged and keeps its position. `open`, `close`, `toggle` and `isOpen` take the id.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#windows -->
```tsx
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
```

## Toolbar: `volt.toolbar`

`add` puts a button into the toolbar. `setBadge` shows a number on it, and 0 hides it. A text key or a plain text is the label.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#toolbar -->
```tsx
const button = volt.toolbar.add({
    id: 'tour.button',
    icon: volt.asset('img/icon.png'),
    label: 'tour.title',
    order: 10,
    onClick: () => volt.windows.toggle('tour.main')
});

button.setBadge(3);
```

## Dialogs: `volt.dialogs`

A question with confirm and cancel, a question with a text field, and a notice. They look like the dialogs of Volt. A dialog stays above every window until the player answers, so a click on a window never hides it.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#dialogs -->
```tsx
if (await volt.dialogs.confirm({ title: 'Tour', message: 'Do you want a name?' })) {
    const name = await volt.dialogs.prompt({ title: 'Tour', message: 'Your name?', maxLength: 20 });

    await volt.dialogs.alert({ title: 'Tour', message: name ? `Hello ${name}` : 'No name.' });
}
```

## Links: `volt.links`

`register` handles a link of the plugin and every longer link below it. `open` opens any link of Volt or of another plugin. Texts, buttons and other plugins can open a window of the plugin this way.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#links -->
```tsx
volt.links.register('tour/open', () => volt.windows.open('tour.main'));
volt.links.open('navigator/toggle');
```

## Texts, files and CSS: `volt.text`, `volt.asset` and `volt.styles`

`volt.text` gives a text of the plugin or of the hotel. `%name%` in the text is replaced by `name`. `volt.asset` gives the address of a file in the plugin folder. `volt.styles` adds CSS. Plugin CSS goes into the layer `volt-plugins`: it wins over the CSS of Volt, and theme CSS wins over it.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#texts -->
```tsx
const greeting = volt.text('tour.hello', { name: 'Ann' });
const icon = volt.asset('img/icon.png');

volt.styles.add('.tour-big { font-size: 16px; }');
volt.styles.load('tour.css');
```

## Saved values: `volt.storage` and `volt.store`

`volt.storage` keeps values in the browser of the player, separate for each plugin, at most 256 KB for each plugin. `set` gives false when the browser blocks storage or the plugin is over its limit. `volt.store` keeps a value in memory, as in [Your first plugin](first-plugin.md).

<!-- sample: docs/plugins/samples/tour/src/index.tsx#storage -->
```tsx
const visits = volt.storage.get('visits', 0) + 1;

volt.storage.set('visits', visits);
```

## Timers: `volt.timers`

Volt stops the timers when the plugin stops.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#timers -->
```tsx
const timer = volt.timers.every(60_000, () => console.info('[tour] one more minute'));

volt.timers.after(5_000, () => timer.cancel());
```

## Menus: `volt.menus`

Entries in the menu of another player (`user`), of the own avatar (`own-avatar`), of a pet (`pet`), of a bot (`bot`), in the panel of a furni (`furni`) and in the "me" menu (`me`). `isVisible` decides for each target. Volt closes the menu after the click.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#menus -->
```tsx
volt.menus.add({
    id: 'tour.wave',
    menu: 'user',
    label: 'tour.wave',
    isVisible: (user) => user.userId > 0,
    onClick: (user) => volt.notifications.bubble({ message: `You wave at ${user.name}.` })
});
```

## Room tools: `volt.roomTools`

An entry in the room tools panel, after the tools of Volt.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#room-tools -->
```tsx
volt.roomTools.add({ id: 'tour.tool', icon: volt.asset('img/icon.png'), label: 'tour.tool', onClick: () => volt.windows.open('tour.main') });
```

## Chat commands: `volt.chat`

A command is `:`, the plugin id, a hyphen and a word, such as `:tour-roll`. Commands of Volt and of the emulator have no hyphen, so a plugin never takes one over. The text does not go to the room.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#chat -->
```tsx
volt.chat.registerCommand(':tour-roll', (args) => {
    const sides = Number(args[0]) || 6;

    volt.notifications.bubble({ message: `You rolled ${1 + Math.floor(Math.random() * sides)}.` });
});
```

## Settings: `volt.settings`

`addTab` adds an entry to the settings menu under the purse. It opens a window with your component. `get`, `set` and `use` keep values like `volt.storage`, and `use` draws again when a value changes.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#settings -->
```tsx
volt.settings.addTab({
    id: 'tour.settings',
    label: 'tour.settings',
    component: () => {
        const isLoud = volt.settings.use('loud', false);

        return <Checkbox checked={isLoud} label="Loud sounds" onChange={(value) => volt.settings.set('loud', value)} />;
    }
});
```

## Screen parts: `volt.screen`

Small parts at fixed places: under the purse (`purse`), in the room view (`room`) and on the hotel view (`hotel-view`). An error while a part draws removes only that part.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#screen -->
```tsx
volt.screen.add({
    id: 'tour.purse',
    place: 'purse',
    component: () => {
        const { credits } = volt.state.currencies.use();

        return <Text small>{`Credits: ${credits}`}</Text>;
    }
});
```

## Notifications and sounds: `volt.notifications` and `volt.sounds`

A bubble and an alert in the look of Volt. A sound of the hotel by its name, or a sound file of the plugin. Like every sound of Volt, a sound plays only after the first click of the player.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#notifications -->
```tsx
volt.notifications.bubble({ message: 'Welcome to the tour.', image: volt.asset('img/icon.png'), link: 'tour/open' });
volt.notifications.alert({ title: 'Tour', message: 'This is an alert.', link: 'tour/open', linkText: 'Open' });
```

<!-- sample: docs/plugins/samples/tour/src/index.tsx#sounds -->
```tsx
volt.sounds.play('credits');
volt.sounds.playFile('sounds/ding.wav');
```

## State: `volt.state`

Read only: the player, the permission keys, the room, the currencies, the inventory and the config values. Each one has `get()` for a plain read and `use()` for a React part. Config values never change while the page runs, so they have `config(key, fallback)` only.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#state -->
```tsx
const RoomName = () => {
    const room = volt.state.room.use();

    return <Text>{room ? room.name : 'Not in a room'}</Text>;
};
const player = volt.state.player.get();
const isStaff = volt.state.permissions.get().includes('moderation.tool');
const hotelName = volt.state.config('hotel.name', 'Hotel');
```

## Game data: `volt.gameData`

The name and the picture of a furni, a badge or a currency, by its id. Show the picture with `FurniImage`, `BadgeImage` or `CurrencyIcon`.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#game-data -->
```tsx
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
```

## Events: `volt.events`

After something happened: `room.entered`, `room.left`, `avatar.clicked`, `furni.clicked`, `chat.received` and `purse.changed`.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#events -->
```tsx
volt.events.on('room.entered', ({ roomId }) => console.info(`[tour] room ${roomId}`));
volt.events.on('chat.received', (chat) => {
    if (chat.text.includes('tour')) volt.notifications.bubble({ message: `${chat.name} talks about the tour.` });
});
```

## Hooks: `volt.hooks`

Before something happens: `chat.send`, `link.open`, `menu.open` and `notification.show`. A hook gives nothing to go on, `false` to cancel, or the value with changes. A hook that answers with a promise has 500 ms. After that the action goes on and the hook counts as an error. A plugin can take over a window of Volt this way: it cancels the link and opens its own window. Links that start with `volt/` skip hooks.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#hooks -->
```tsx
volt.hooks.on('chat.send', (chat) => {
    if (chat.text.includes('password')) return false;

    return { text: chat.text.replaceAll(':)', '(smile)') };
});
```

## Wired editors: `volt.wired`

A Wired box of the server part can name an editor of the client part. Draw the fields with the Wired form parts. Volt draws the frame, the furni picks, the delay, the sources and the buttons. While the client part does not run, Volt draws a form from the fields of the box.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#wired -->
```tsx
volt.wired.registerEditor('tour.points', ({ values, change }) => (
    <WiredNumberField label="Points" value={values.numbers[0] ?? 1} min={1} max={100} onChange={(points) => change({ numbers: [points] })} />
));
```

## Messages: `volt.messages`

A plugin with a server part sends and gets named messages. See [Messages with a server part](messages.md).

## Id and version: `volt.id` and `volt.version`

The plugin id and the version from `plugin.json`.
