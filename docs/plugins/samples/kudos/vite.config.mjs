import { definePluginConfig } from 'volt-plugin-sdk/vite';

// The server build writes messages.json. This build writes src/messages.gen.ts from it, and the messages number into dist/plugin.json.
export default definePluginConfig({ root: import.meta.dirname, serverPart: './server-part/messages.json' });
