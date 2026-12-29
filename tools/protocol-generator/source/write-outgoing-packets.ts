import type { Packet, PacketSchema } from './packet-schema.ts';
import { capitalize } from './write-incoming-packets.ts';

const OUTGOING_TYPES: Readonly<Record<string, string>> = {
  boolean: 'boolean',
  byte: 'number',
  HashedIds: 'ReadonlyMap<string, number>',
  integer: 'number',
  'integer[]': 'readonly number[]',
  longString: 'string',
  NumberedStrings: 'readonly string[]',
  SpokenTexts: 'readonly SpokenText[]',
  string: 'string',
  'string[]': 'readonly string[]',
  WiredContract: 'WiredContract',
  WiredScreen: 'WiredScreen',
};

const HANDWRITTEN_WRITERS: Readonly<Record<string, string>> = {
  WiredContract: '../wired-contract.ts',
  WiredScreen: '../wired-screen.ts',
};

const writeFieldType = (type: string): string => {
  const outgoingType = OUTGOING_TYPES[type];
  if (!outgoingType) throw new Error(`Outgoing packets cannot hold a field of type ${type}`);
  return outgoingType;
};

const writeField = (field: string, type: string): string =>
  HANDWRITTEN_WRITERS[type]
    ? `.writeWith(write${type}, packet.${field})`
    : `.write${capitalize(type).replace('[]', 'List')}(packet.${field})`;

const writeImports = (): readonly string[] =>
  Object.entries(HANDWRITTEN_WRITERS).map(([type, path]) => `import { type ${type}, write${type} } from '${path}';`);

const writeOutgoingPacket = (name: string, { fields, header }: Packet): string => {
  const entries = Object.entries(fields);
  const parameters =
    entries.length === 0
      ? ''
      : `packet: { ${entries.map(([field, type]) => `readonly ${field}: ${writeFieldType(type)}`).join('; ')} }`;
  const writes = entries.map(([field, type]) => writeField(field, type)).join('');
  return `export const encode${capitalize(name)} = (${parameters}): Uint8Array<ArrayBuffer> => new PacketWriter(${header})${writes}.finish();`;
};

export const writeOutgoingPackets = ({ build, outgoing }: PacketSchema): string =>
  [
    "import { PacketWriter, type SpokenText } from '../packet-writer.ts';",
    ...writeImports(),
    `export const PROTOCOL_BUILD = '${build}';`,
    ...Object.entries(outgoing).map(([name, packet]) => writeOutgoingPacket(name, packet)),
  ].join('\n\n');
