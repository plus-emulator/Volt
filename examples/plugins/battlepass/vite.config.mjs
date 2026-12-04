import { definePluginConfig } from '../../../packages/plugin-sdk/vite.mjs';

// server-part/messages.json is a copy of the file that the build of the emulator example `BattlePass` writes. Copy it again when a message changes.
export default definePluginConfig({ root: import.meta.dirname, serverPart: './server-part/messages.json' });
