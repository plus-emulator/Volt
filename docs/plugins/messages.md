# Messages with a server part

A plugin can have two parts: a client part in Volt and a server part in the emulator. They have the same id and talk with named JSON messages. The battle pass example has both parts: the client part is `examples/plugins/battlepass` in Volt, and the server part is `examples/plugins/BattlePass` in the emulator. The emulator page `docs/plugins/authors/client-messages.md` (Messages to the client part) explains the server side: the `[Message]` records, the handlers and the tests.

## The manifest and the build

The server part is the source of the messages. Its build writes `messages.json` next to its `plugin.json`, from the C# `[Message]` records. The client part names that file in `vite.config.mjs`:

<!-- sample: docs/plugins/samples/kudos/vite.config.mjs -->
```mjs
import { definePluginConfig } from 'volt-plugin-sdk/vite';

// The server build writes messages.json. This build writes src/messages.gen.ts from it, and the messages number into dist/plugin.json.
export default definePluginConfig({ root: import.meta.dirname, serverPart: './server-part/messages.json' });
```

- `npm run build` writes `src/messages.gen.ts` with a TypeScript type for each record and a typed name for each message. Check it in, and never edit it. Build the server part first when a message changes.
- The build writes the `messages` number of the server part into `dist/plugin.json`. Do not write `messages` in the `plugin.json` of the client part: the build fails when it is there.
- Volt starts the client part only while the server plugin runs with the same `messages` number. So an old client part never talks to a new server part. When the numbers differ, the client part stays off, and staff see the reason in the plugin status window.
- The client part needs plugin API 1.3 for typed names, and a `version` of 1 to 32 characters.

The file `messages.json` lists the messages to the client (`toClient`), the messages from the client (`fromClient`), the questions with their answer (`requests`), and the types:

<!-- sample: docs/plugins/samples/kudos/server-part/messages.json -->
```json
{
  "$comment": "Written by the build from the [Message] records. Do not edit.",
  "format": 1,
  "plugin": "kudos",
  "messages": 1,
  "toClient": [
    { "name": "kudos.state", "type": "KudosState" }
  ],
  "fromClient": [
    { "name": "kudos.wave", "type": "Wave" }
  ],
  "requests": [
    { "name": "kudos.give", "type": "GiveKudos", "answer": "GiveKudosAnswer" }
  ],
  "types": {
    "GiveKudos": { "kind": "record", "fields": [ { "name": "to", "type": "PlayerId" } ] },
    "GiveKudosAnswer": { "kind": "record", "fields": [ { "name": "result", "type": "GiveResult" } ] },
    "GiveResult": { "kind": "enum", "members": ["Given", "Self", "NoneLeft", "NotOnline"] },
    "KudosState": { "kind": "record", "fields": [
      { "name": "received", "type": "int" },
      { "name": "leftToday", "type": "int" },
      { "name": "nextMilestone", "type": "int?" }
    ] },
    "Wave": { "kind": "record", "fields": [ { "name": "times", "type": "int", "optional": true } ] }
  }
}
```

The build makes this from it. A property is the same name in camel case, a typed id such as `PlayerId` is a number, an enum is a union of its member names, a date is ISO 8601 text, `int?` is `number | null` and a list is a read-only array:

<!-- sample: docs/plugins/samples/kudos/src/messages.gen.ts -->
```ts
// Generated from server-part/messages.json by volt-plugin-sdk. Do not edit: build the server part, then this part.
import { defineMessages, fromClient, request, toClient } from 'volt-plugin-sdk';

export interface GiveKudos {
    readonly to: number;
}

export interface GiveKudosAnswer {
    readonly result: GiveResult;
}

export type GiveResult = 'Given' | 'Self' | 'NoneLeft' | 'NotOnline';

export interface KudosState {
    readonly received: number;
    readonly leftToday: number;
    readonly nextMilestone: number | null;
}

export interface Wave {
    readonly times?: number;
}

export const messages = defineMessages({
    state: toClient<KudosState>('kudos.state'),
    wave: fromClient<Wave>('kudos.wave'),
    give: request<GiveKudos, GiveKudosAnswer>('kudos.give')
});
```

## How a client part starts

1. After the login, the emulator sends the list of its plugins. Volt starts the client part when its server part is in the list with the same `messages` number.
2. When `activate` is done, Volt tells the emulator that the client part is ready.
3. The server part gets the event "client part ready" for that player, and sends its first data. So add your message handlers in `activate`.
4. When the owner stops the server part, Volt stops the client part for every online player at once. When the owner starts it again, Volt starts the client part again with a new `volt` object.

## Messages from the server part

`volt.messages.on` takes a typed name of `toClient` and calls the handler with the body of each message. The body has the type of the record:

<!-- sample: docs/plugins/samples/kudos/src/index.tsx#on -->
```tsx
volt.messages.on(messages.state, (body) => state.set(body));
```

## Messages to the server part

`volt.messages.send(messages.wave, body)` sends a message of `fromClient`. `volt.messages.request(messages.give, body)` sends a question of `requests` and gives the typed answer. It fails when no answer comes in 5 seconds, for example because the handler of the server part failed. A name of the wrong kind throws, so `on` never takes a question.

<!-- sample: docs/plugins/samples/kudos/src/index.tsx#request -->
```tsx
const give = async (to: number, player: string) => {
    try {
        const answer = await volt.messages.request(messages.give, { to });

        volt.notifications.bubble({ message: volt.text(`kudos.result.${answer.result}`, { player }) });
    } catch {
        volt.notifications.bubble({ message: volt.text('kudos.no_answer') });
    }
};

volt.messages.send(messages.wave, { times: 2 });
```

A text name such as `volt.messages.on('kudos.state', ...)` still works in API 1.11, with a warning in the console. It is deprecated and goes in a later version.

The client part never decides. The server part checks each message: here it checks the tier, the track and the gold pass, gives each reward only once, and takes a price only once, also when the player sends the same request twice. A purchase names the price that the player confirmed, so the server part never takes another price.

## Draw in photos

The camera takes photos on the server, in a page without the client. The client part does not run there, so what it draws in a room is missing in photos. Since API 1.10, a plugin can draw it in the photo too:

1. The `plugin.json` of the server part names one of its requests: `"photo": "<id>.<name>"`. For each photo the emulator asks this request for the player who takes the photo, with the body `{}`. It waits 0.5 seconds. Without an answer, the photo goes on without the drawing.
2. The client part has the file `src/photo.ts`. The build makes a file of its own from it. Its default export is a function that gets `roomId` and `data`, the answer of the request:

   ```ts
   import type { PhotoDrawing } from 'volt-plugin-sdk';

   const draw: PhotoDrawing<KudosAnswer> = ({ roomId, data }) => {
       const drawing = drawInRoom(roomId, data);

       return () => drawing.destroy();
   };

   export default draw;
   ```

- The function runs when the room of the photo is ready, just before the picture. The function that it returns takes the drawing away after it.
- An answer with a web address in one of its texts is not drawn.
- The page has only the Renderer (`volt-plugin-sdk/renderer`) and `pixi.js`. The build stops when the photo file uses anything else of Volt or the SDK at run time. Types are fine.
- Draw at once, without a fade: there is only one picture.
- The camera loads the files of a plugin that is in `plugins.enabled`. A plugin that fails or takes longer than 2 seconds is left out, and the photo goes on.
- The file may load files from the folder of the plugin only. The camera blocks every other address, so that part of the drawing is missing in the photo.
- A change of `plugins.enabled` counts from the next photo. The camera service does not need a restart.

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
