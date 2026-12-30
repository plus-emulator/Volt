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

const SIGN_IN_PACKETS: ReadonlySet<string> = new Set(['clientHello', 'login']);

const writeFieldType = (type: string): string => {
  const outgoingType = OUTGOING_TYPES[type];
  if (!outgoingType) throw new Error(`Outgoing packets cannot hold a field of type ${type}`);
  return outgoingType;
};

const writeField = (field: string, type: string): string =>
  HANDWRITTEN_WRITERS[type]
    ? `.writeWith(write${type}, packet.${field})`
    : `.write${capitalize(type).replace('[]', 'List')}(packet.${field})`;

const writeImports = (usedTypes: ReadonlySet<string>): readonly string[] =>
  Object.entries(HANDWRITTEN_WRITERS)
    .filter(([type]) => usedTypes.has(type))
    .map(([type, path]) => `import { type ${type}, write${type} } from '${path}';`);

const writeOutgoingPacket = (name: string, { fields, header }: Packet): string => {
  const entries = Object.entries(fields);
  const parameters =
    entries.length === 0
      ? ''
      : `packet: { ${entries.map(([field, type]) => `readonly ${field}: ${writeFieldType(type)}`).join('; ')} }`;
  const writes = entries.map(([field, type]) => writeField(field, type)).join('');
  return `export const encode${capitalize(name)} = (${parameters}): Uint8Array<ArrayBuffer> => new PacketWriter(${header})${writes}.finish();`;
};

const writePackets = (packets: readonly (readonly [string, Packet])[]): string => {
  const usedTypes = new Set(packets.flatMap(([, { fields }]) => Object.values(fields)));
  return [
    `import { PacketWriter${usedTypes.has('SpokenTexts') ? ', type SpokenText' : ''} } from '../packet-writer.ts';`,
    ...writeImports(usedTypes),
    ...packets.map(([name, packet]) => writeOutgoingPacket(name, packet)),
  ].join('\n\n');
};

export const writeOutgoingPackets = (
  schema: PacketSchema,
): Readonly<Record<'outgoing-packets.ts' | 'outgoing-panel-packets.ts' | 'sign-in-packets.ts', string>> => {
  const panelPackets = new Set(schema.panelPackets);
  const packets = Object.entries(schema.outgoing);
  const signInPackets = packets.filter(([name]) => SIGN_IN_PACKETS.has(name));
  const laterPackets = packets.filter(([name]) => !SIGN_IN_PACKETS.has(name));
  return {
    'outgoing-packets.ts': writePackets(laterPackets.filter(([name]) => !panelPackets.has(name))),
    'outgoing-panel-packets.ts': writePackets(laterPackets.filter(([name]) => panelPackets.has(name))),
    'sign-in-packets.ts': `${writePackets(signInPackets)}\n\nexport const PROTOCOL_BUILD = '${schema.build}';`,
  };
};
