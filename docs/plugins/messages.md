# Messages with a server part

A plugin can have two parts: a client part in Volt and a server part in the emulator. They have the same id and talk with named JSON messages. The battle pass example has both parts: the client part is `examples/plugins/battlepass` in Volt, and the server part is `examples/plugins/BattlePass` in the emulator. The emulator pages "Messages to the client part" explain the server side.

## The manifest

A client part with a server part has `messages` in its `plugin.json`. It also needs plugin API 1.1 or newer, and a `version` of 1 to 32 characters:

<!-- sample: examples/plugins/battlepass/plugin.json -->
```json
{
    "id": "battlepass",
    "name": "Battle Pass",
    "version": "2.0.0",
    "authors": ["Volt"],
    "api": "1.2",
    "texts": { "en": "texts/en.json", "de": "texts/de.json", "nl": "texts/nl.json" },
    "messages": 2
}
```

- `messages` is a whole number. The server part states the same number. Volt starts the client part only while the server plugin runs with the same number. So an old client part never talks to a new server part.
- Raise the number in both parts when the messages change in a way that the other part cannot read.
- When the numbers differ, the client part stays off. Staff see a notice and the reason in the plugin status window.

## How a client part starts

1. After the login, the emulator sends the list of its plugins. Volt starts the client part when its server part is in the list with the same `messages` number.
2. When `activate` is done, Volt tells the emulator that the client part is ready.
3. The server part gets the event "client part ready" for that player, and sends its first data. So add your message handlers in `activate`.
4. When the owner stops the server part, Volt stops the client part for every online player at once. When the owner starts it again, Volt starts the client part again with a new `volt` object.

## Messages from the server part

Write the types of the messages yourself. A property of a C# record is the same name in camel case: `XpForNext` becomes `xpForNext`. A typed id such as `PlayerId` is a number, an enum is the name of its member, and a date is ISO 8601 text.

<!-- sample: examples/plugins/battlepass/src/pass.ts#state-type -->
```ts
/** `battlepass.state`: the progress of the player in the season `seasonId`, and the tiers claimed on each track. */
export interface PassState {
    seasonId: number;
    xp: number;
    level: number;
    goldPass: boolean;
    freeClaimed: number[];
    goldClaimed: number[];
}
```

`volt.messages.on` calls the handler with the body of each message of that name:

<!-- sample: examples/plugins/battlepass/src/index.tsx#on -->
```tsx
volt.messages.on<Season>('battlepass.season', (body) => {
    season.set(body);
    showBadge();
});

volt.messages.on<PassState>('battlepass.state', (body) => {
    const before = pass.get();
    const sameSeason = before?.seasonId === body.seasonId;

    pass.set(body);
    showBadge();

    if (sameSeason && body.goldPass && !before.goldPass)
        volt.notifications.bubble({ message: volt.text('battlepass.gold.received'), image: volt.asset('img/tier.png'), link: 'battlepass/open' });
    else if (sameSeason && body.level > before.level)
        volt.notifications.bubble({ message: volt.text('battlepass.tier_reached', { level: body.level }), image: volt.asset('img/tier.png'), link: 'battlepass/open' });
});
```

## Messages to the server part

`volt.messages.send(name, body)` sends a message. `volt.messages.request(name, body)` sends a question and gives the answer of the server part. It fails when no answer comes in 5 seconds, for example because the handler of the server part failed.

<!-- sample: examples/plugins/battlepass/src/index.tsx#request -->
```tsx
/** The server part checks every request and answers with a code when it refuses. It sends the new state before its answer. */
const ask = async (what: string, name: string, body: object) => {
    if (busy.get() !== null) return;

    busy.set(what);

    try {
        const answer = await volt.messages.request<Answer>(name, body);

        if (answer.ok) volt.sounds.play('credits');
        else await showError(answer.error);
    } catch {
        await showError('no_answer');
    } finally {
        busy.set(null);
    }
};
```

The client part never decides. The server part checks each message: here it checks the tier, the track and the gold pass, gives each reward only once, and takes a price only once, also when the player sends the same request twice. A purchase names the price that the player confirmed, so the server part never takes another price.

## Rules and limits

- A name is the plugin id, a dot, then 1 to 64 letters, digits, dots, hyphens or underscores, such as `battlepass.claim`. A plugin can only send and get its own names. Names that start with `volt.` belong to Volt.
- The body is one JSON object. A message without data has the body `{}`.
- A message to the server part has at most 8 KB of JSON. `send` and `request` throw for a larger one, and send nothing.
- A message to the client part has at most 64 KB.
- The emulator takes at most 10 messages per second from one player and drops the others.
- A message for a player whose client part is not ready is dropped.
- The errors of a client part with a server part also go to the emulator. The owner sees them with `plugins info <id>`.

## Install both parts

1. Copy the DLL of the server part into the folder `plugins` of the emulator.
2. Copy the build of the client part into the folder `plugins/<id>/` of Volt, and add the id to `plugins.enabled` in `ui-config.json`. See [Set up a hotel](hotel-setup.md).
