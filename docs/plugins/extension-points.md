# Extension points

The `volt` object that `activate` gets is the stable API, version 1.11. This page shows each of its parts with a sample. All samples are from the sample plugin `docs/plugins/samples/tour`.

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

Links of Volt that plugins and themes use most:

| Link | Opens |
|---|---|
| `navigator/toggle`, `navigator/goto/home` | the navigator, or the home room |
| `catalog/open`, `catalog/open/hc_membership` | the catalog, or one of its pages by name |
| `inventory/toggle`, `inventory/show/furni`, `inventory/show/badges` | the inventory, or one of its tabs |
| `friends/toggle` | the friend list |
| `avatar-editor/show` | the avatar editor |
| `achievements/show`, `quests/show`, `dailytasks/open` | achievements, quests and daily tasks |
| `user-settings/toggle/other`, `user-settings/toggle/audio` | one part of the settings: `audio`, `chat`, `other` or `wordfilter` |
| `habboUI/open/hccenter`, `habboUI/open/vault` | the Habbo Club center and the vault |
| `help/show` | the help window |
| `camera/toggle`, `games/toggle` | the camera and the game center |

<!-- sample: docs/plugins/samples/tour/src/index.tsx#links -->
```tsx
volt.links.register('tour/open', () => volt.windows.open('tour.main'));
volt.links.open('navigator/toggle');
```

## Texts, files and CSS: `volt.text`, `volt.asset` and `volt.styles`

`volt.text` gives a text of the plugin or of the hotel. `%name%` in the text is replaced by `name`. `volt.asset` gives the address of a file in the plugin folder. `volt.styles` adds CSS.

Where plugin CSS stands:

- Plugin CSS goes into the layer `volt-plugins`. It wins over the CSS of Volt, and theme CSS wins over it. With `!important` the order turns around: a Volt rule with `!important` wins over a plugin rule with `!important`. A `style` attribute wins over every rule without `!important`.
- Use one way: import a CSS file in `src/index.tsx`, such as `import './style.css'`. The build adds it to `plugin.json`. Use `volt.styles.add` only for CSS that the plugin makes while it runs, and `volt.styles.load` only for a CSS file that the plugin loads later.
- Take colours from theme values, so the plugin follows every theme. Declare your own values in `values` of `plugin.json`; see [Interface parts](interface-parts.md#theme-values).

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

Entries in the menus of Volt. `menu` names the menu, and `onClick` and `isVisible` get its target. `isVisible` decides for each target. Volt closes the menu after the click.

| Menu | Where | Target |
|---|---|---|
| `user`, `own-avatar`, `pet`, `bot` | the menu over a figure in the room. `user` is another player. | `AvatarTarget`, `PetTarget`, `BotTarget` |
| `user-infostand`, `own-avatar-infostand`, `pet-infostand`, `bot-infostand`, `furni-infostand` | buttons of the info stand, the panel in the lower right corner. On a phone, the user buttons are in the info sheet. | the same target as the menu, `FurniTarget` for furni |
| `me` | the menu of the "me" button. It shows `icon`. | `MeTarget` |
| `inventory-furni` | buttons of the furni that is picked in the inventory, and its long-press menu on a phone | `InventoryFurniTarget` |
| `friend` | a right click on a friend in the friend list, or a long press on a phone | `FriendTarget` |
| `chat-name` | a right click on a line of the chat history, or a tap on the name on a phone | `ChatNameTarget` |
| `navigator-room` | a right click on a room in the navigator, or a long press on a phone | `NavigatorRoomTarget` |
| `wired-variable` | buttons for the picked variable in the Variables tab of the Wired tools, next to the Web API explorer button, since API 1.9. Volt shows them only for a custom variable, which a variable furni defines. Keep the label short: on a computer the button is 62 pixels wide. | `WiredVariableTarget` |

`InventoryFurniTarget` has `itemIds`, the ids of all furni of the stack, since API 1.8. They are the ids at the moment of the click. `volt.state.inventory` has the ids that are in the inventory now.

The menu `furni` is the old name of `furni-infostand`. Volt still takes it, with a warning.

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

Buttons in the info stands:

<!-- sample: docs/plugins/samples/tour/src/index.tsx#menus-infostand -->
```tsx
volt.menus.add({
    id: 'tour.profile',
    menu: 'user-infostand',
    label: 'tour.profile',
    onClick: (user) => volt.links.open(`tour/profile/${user.userId}`)
});
volt.menus.add({ id: 'tour.copy', menu: 'furni-infostand', label: 'tour.copy', onClick: (furni) => navigator.clipboard.writeText(furni.name) });
```

Entries for friends, inventory furni, chat names and rooms:

<!-- sample: docs/plugins/samples/tour/src/index.tsx#menus-lists -->
```tsx
volt.menus.add({ id: 'tour.gift', menu: 'friend', label: 'tour.gift', isVisible: (friend) => friend.isOnline, onClick: (friend) => volt.links.open(`tour/gift/${friend.userId}`) });
volt.menus.add({ id: 'tour.price', menu: 'inventory-furni', label: 'tour.price', onClick: (furni) => volt.links.open(`tour/price/${furni.typeId}`) });
volt.menus.add({ id: 'tour.report', menu: 'chat-name', label: 'tour.report', isVisible: (sender) => sender.userId > 0, onClick: (sender) => volt.links.open(`tour/report/${sender.userId}`) });
volt.menus.add({ id: 'tour.rate', menu: 'navigator-room', label: 'tour.rate', onClick: (room) => volt.links.open(`tour/rate/${room.roomId}`) });
```

## Room tools: `volt.roomTools`

An entry in the room tools panel, after the tools of Volt.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#room-tools -->
```tsx
volt.roomTools.add({ id: 'tour.tool', icon: volt.asset('img/icon.png'), label: 'tour.tool', onClick: () => volt.windows.open('tour.main') });
```

Since API 1.4, `volt.roomTools.highlightFurni(ids)` gives floor furni in the room the glow of a Wired selection, for example the furni that a tool works on. A new call replaces the furni of the last call, and `highlightFurni([])` removes the glow. The glow also goes away when the plugin stops. A furni that comes into the room after the call gets no glow, so call it again when the list changes.

Since API 1.4, `volt.roomTools.onAreaSelect(handler)` lets the player hold Shift and drag over the room floor to mark an area of tiles, as with the area of a Wired box. Furni are see-through while Shift is down. The handler gets `{ x, y, width, length }` when the mouse button goes up. Remove the handle when the tool closes.

Since API 1.5, `volt.roomTools.onTileSelect(handler)` gives the handler the tile `{ x, y }` of each click on the room floor while the handle lives. The own avatar does not walk there. A click on a furni or an avatar works as usual. When two handles wait for a tile, only the newest gets it. The handler gets no tile while the player moves furni, watches a room as a spectator or plays in a game room. A click on a furni that the player can walk on, such as a rug, still makes the avatar walk. Remove the handle when the tool closes, so the player can walk again. This room tool turns the pick on and off:

<!-- sample: docs/plugins/samples/tour/src/index.tsx#room-tools-tile -->
```tsx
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
```

## Chat commands: `volt.chat`

A command is `:`, the plugin id, a hyphen and a word, such as `:tour-roll`. Commands of Volt and of the emulator have no hyphen, so a plugin never takes one over. The text does not go to the room. The handler gets `args`, the words after the command, and `text`, the whole line with the command, such as `:tour-roll 20`.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#chat -->
```tsx
volt.chat.registerCommand(':tour-roll', (args) => {
    const sides = Number(args[0]) || 6;

    volt.notifications.bubble({ message: `You rolled ${1 + Math.floor(Math.random() * sides)}.` });
});
```

## The chat field: `volt.chat.field`

Since API 1.6. A plugin can read and set the chat field of the room, and take keys in it, for example to show a list of suggestions above the field.

- `use()` is a React hook that gives the text of the field and whether the field has the focus. The text is empty when there is no chat field, for example on the hotel view or while the flood block runs.
- `setText(text)` puts the text in the field with the caret at the end, as if the player typed it.
- `onKey(handler)` runs before Volt uses ArrowUp, ArrowDown, Tab, Enter or Escape in the field. Return `true` when the plugin used the key. Then Volt and the browser do nothing with it. Enter sends nothing, and Tab does not move the focus. A key with Ctrl, Alt or Meta, or a key while an input method composes, never reaches a plugin. Take a key only while your list is open, so the chat works as before.
- `setPopup({ listId, activeId })` gives the field the WAI-ARIA combobox state of your list: `aria-expanded`, `aria-controls` and `aria-activedescendant`. `setPopup(null)` marks the list as closed. While a plugin has a key handler or a popup, the field has `role="combobox"`.

Draw the list in the screen place `chat-field`. Everything goes away when the plugin stops.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#chat-field -->
```tsx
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
```

## Chat lines: `volt.chat.lines`

Since API 1.11. A plugin can change the text of a chat line that Volt already shows, for example to put a translation in its place.

- The event `chat.received` gives each line of a player, a pet or a bot an `id`.
- `setText(id, text)` changes the text of that line in the room and in the chat history. Call it in the handler, and the line shows the new text from the start. Call it later, and Volt changes the line in one step.
- It gives `false` when nothing can show the text any more, or when the text has no visible character. Volt knows the last 250 lines of the room the player is in. A line of a pet or a bot is not in the chat history, so it ends with its bubble.
- The text is plain text, like a line that a player types. It can have 1,000 characters. A bubble has a largest height, so it cuts the rest of a very long text. The chat history on a phone shows all of it.
- Only the text changes. The style, the name, the colour and the face stay.
- The player can still see the original text: on a computer as a hint when the mouse is over the line, and on a phone as a second line in the chat history. A report to the moderators always sends the original text.
- When two plugins change one line, the last call wins. A changed line stays changed when the plugin stops.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#chat-lines -->
```tsx
volt.events.on('chat.received', (chat) => {
    if (!chat.text.includes('brb')) return;

    volt.chat.lines.setText(chat.id, chat.text.replaceAll('brb', volt.text('tour.brb')));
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

Small parts at fixed places: under the purse (`purse`), in the room view (`room`), on the hotel view (`hotel-view`), above the chat field of the room (`chat-field`, since API 1.6), above the message field of the messenger (`messenger`, since API 1.7), at the bottom of each info stand (`user-infostand`, `own-avatar-infostand`, `pet-infostand`, `bot-infostand`, `furni-infostand`), and above each avatar in the room (`avatar`, since API 1.5). A part in an info stand gets `target`, who or what the info stand shows. An error while a part draws removes only that part.

The place `chat-field` is a box above the chat field. It is as wide as the field, and its bottom edge is on the top edge of the field. It moves with the field in the touch layout and in every theme. The box itself takes no clicks, only its parts do. See [The chat field](#the-chat-field-voltchatfield) for a sample.

The place `messenger` is a box above the message field of the messenger window. It is as wide as the field, and its bottom edge is on the top edge of the field. Volt draws it only while the open chat is with a friend, not with a group. A part gets `friendId`, the friend of the open chat, and `text`, what the player typed in the field and has not sent yet. The part draws again when the player types. The box itself takes no clicks, only its parts do.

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

A level or a clan tag in the info stand of a player:

<!-- sample: docs/plugins/samples/tour/src/index.tsx#screen-infostand -->
```tsx
volt.screen.add({
    id: 'tour.level',
    place: 'user-infostand',
    component: ({ target }) => <div className="tour-level">{volt.text('tour.level', { name: target.name })}</div>
});
```

A part in the place `avatar` is drawn once above each player, pet and bot in the room, and follows its avatar when it walks, sits or the camera moves. It gets `target`, the avatar: `kind`, `id`, `name`, `roomIndex` and `isOwn`. Return `null` for an avatar that needs no part. The parts of all plugins stand in a column above the head, a lower `order` higher up. The place takes no clicks, so a click on the avatar still opens its menu. Do not set `pointer-events` on the part, or it can block that click. Keep it small: a room can have many avatars. An error while the part draws for one avatar removes the part for all avatars and counts once. A theme that replaces `core.room` has no avatar parts. A name tag for each player:

<!-- sample: docs/plugins/samples/tour/src/index.tsx#screen-avatar -->
```tsx
volt.screen.add({
    id: 'tour.tag',
    place: 'avatar',
    component: ({ target }) => (target.kind === 'user' ? <div className="tour-tag">{target.isOwn ? 'You' : target.name}</div> : null)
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

## Hotel texts: `volt.hotelTexts`

Since API 1.11. A plugin can show other texts in the place of the texts of the hotel, for example a translation. This works for:

- the localization texts, such as button labels and window titles;
- the names and descriptions of furni and products;
- the captions and the texts of catalog pages.

Volt finds a replacement by the text itself, not by a key. So one replacement works in every place that shows this text.

- `onMissing` gives the plugin the hotel texts that Volt drew and that have no replacement. They come in batches, at most every 250 ms, with at most 2,000 texts. Each handler gets a text once, until its own plugin calls `clear()`. Add the handler in `activate`: it only gets the texts that Volt draws from then on.
- `replace` gives Volt the new texts. The key is the text exactly as `onMissing` gave it. Volt then draws its open windows again, within 250 ms. New entries come on top of the entries that the plugin gave before. `replace` throws a `TypeError` for a value that is not an object.
- `clear` removes all replacements of the plugin. Call it before you change the language. Volt then draws the hotel's own texts again and reports them to the handlers of this plugin again. Other plugins notice nothing. When the plugin has no replacements, `clear` draws nothing, and a text comes again when Volt draws it the next time. A text that Volt drew but did not report or replace yet comes in the next batch.
- When two plugins replace the same text, the plugin with the first id in the alphabet wins.
- A replacement is never replaced again. So `Yes` can become `No` while `No` becomes `Yes`.
- Texts that players write never come to the plugin: chat, room names, mottos and group names.
- A part that keeps a text in memory shows a replacement only when it opens again, such as a dialog that is already open.

Some hotel texts are not words to read, but values that the client uses. Volt never reports or replaces these:

- a text that starts with `event:`, `http://`, `https://`, `/` or `:`;
- a text with `${`, `%{` or `<!` in it;
- a text that, without its tags, has no white space and has a `/` or a `_` in it, such as a file name;
- a text without a letter, such as a number;
- a text with tags that Volt cannot split safely, such as a tag that does not close or a `<` or `>` inside a quoted value;
- a text with two or more links, because the links could trade their words.

A replacement must follow these rules:

- It does not start with `event:`, `http://`, `https://`, `/` or `:`, and has no `${`, `%{` or `<!` in it.
- It does not start like an address: `www.`, or a name with a colon and no space after it, such as `data:x`. Volt also finds an address that is split by a tab or a line break.
- It is not the key of a hotel text, and it has no more `{` than the hotel text.
- Each character reference with a number, such as `&#27;`, is also in the hotel text, at most as often as there.
- It has no control character other than a tab or a line break, and no more characters that turn the direction of the text than the hotel text.
- It has exactly the parameters of the hotel text, such as `%name%`, each the same number of times. Volt fills them in after it takes the replacement.
- It has the same HTML tags in the same order. Each tag is exactly the same text, from `<` to `>`. Volt draws many hotel texts as HTML, with links that run actions in the client.
- Outside the tags it has no new `<`.
- It has no more line breaks than the hotel text. A character reference for a line break, such as `&#10;`, counts as one.
- It is at most 5 times as long as the hotel text, plus 40 characters.

Volt checks the tags, not the meaning. A wrong translation of a link still shows as the words of that link.

Volt drops an entry that breaks a rule, an empty text, a text that does not change, and a text that is too long. See [Limits and failures](limits.md). A dropped entry is not an error of the plugin. `replace` returns how many entries Volt took.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#hotel-texts -->
```tsx
const ownWords: Record<string, string> = { Friends: 'Buddies', Inventory: 'My things' };

volt.hotelTexts.onMissing((texts) => {
    const known = texts.filter((text) => Object.hasOwn(ownWords, text));

    volt.hotelTexts.replace(Object.fromEntries(known.map((text) => [text, ownWords[text]])));
});
```

## Events: `volt.events`

After something happened: `room.entered`, `room.left`, `avatar.clicked`, `furni.clicked`, `chat.received` and `purse.changed`. Since API 1.5 also `avatar.joined`, `avatar.left`, `furni.placed` and `furni.removed`.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#events -->
```tsx
volt.events.on('room.entered', ({ roomId }) => console.info(`[tour] room ${roomId}`));
volt.events.on('chat.received', (chat) => {
    if (chat.text.includes('tour')) volt.notifications.bubble({ message: `${chat.name} talks about the tour.` });
});
```

The room events give the same avatar as `avatar.clicked`, and the same furni as `furni.clicked`. When the player enters a room, `avatar.joined` comes for each avatar there and `furni.placed` for each furni there. When the player leaves a room, `avatar.left` and `furni.removed` do not come: `room.left` comes. A plugin that starts while the player is in a room gets no events for what was there before it listened.

<!-- sample: docs/plugins/samples/tour/src/index.tsx#events-room -->
```tsx
volt.events.on('avatar.joined', (avatar) => console.info(`[tour] ${avatar.name} came in`));
volt.events.on('avatar.left', (avatar) => console.info(`[tour] ${avatar.name} went out`));
volt.events.on('furni.placed', (furni) => console.info(`[tour] ${furni.name} was placed`));
volt.events.on('furni.removed', (furni) => console.info(`[tour] ${furni.name} was removed`));
```

## Hooks: `volt.hooks`

Before something happens: `chat.send`, `link.open`, `menu.open` and `notification.show`. `menu.open` runs before a menu over a figure or the furni info stand opens. A hook gives nothing to go on, `false` to cancel, or the value with changes. A hook that cancels gives the player no reason; show one with `volt.notifications.bubble` when the player should know. A hook that answers with a promise has 500 ms. After that the action goes on and the hook counts as an error. A plugin can take over a window of Volt this way: it cancels the link and opens its own window. Links that start with `volt/` skip hooks.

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

A plugin with a server part sends and gets typed messages: `volt.messages.on(messages.state, handler)`. The build writes the typed names into `src/messages.gen.ts` from the server part. See [Messages with a server part](messages.md).

## Id and version: `volt.id` and `volt.version`

The plugin id and the version from `plugin.json`.
