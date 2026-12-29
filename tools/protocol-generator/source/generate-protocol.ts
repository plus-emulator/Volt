import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { readPacketSchema } from './packet-schema.ts';
import { writeIncomingReaders, writeIncomingTypes } from './write-incoming-packets.ts';
import { writeOutgoingPackets, writeSignInPackets } from './write-outgoing-packets.ts';

const PROTOCOL_DIRECTORY = 'packages/protocol';
const isCheckOnly = process.argv.includes('--check');
const schema = readPacketSchema(`${PROTOCOL_DIRECTORY}/packet-schema.json`);

const generatedFiles = {
  'incoming-packets.ts': writeIncomingTypes(schema),
  'incoming-readers.ts': writeIncomingReaders(schema),
  'outgoing-packets.ts': writeOutgoingPackets(schema),
  'sign-in-packets.ts': writeSignInPackets(schema),
};

for (const [fileName, content] of Object.entries(generatedFiles)) {
  const path = `${PROTOCOL_DIRECTORY}/source/generated/${fileName}`;
  const formattedContent = execFileSync('node_modules/.bin/biome', ['format', `--stdin-file-path=${path}`], {
    encoding: 'utf8',
    input: content,
  });
  if (!isCheckOnly) {
    writeFileSync(path, formattedContent);
  } else if (readFileSync(path, 'utf8') !== formattedContent) {
    console.error(`${path} does not match packet-schema.json. Run pnpm generate:protocol.`);
    process.exitCode = 1;
  }
}
