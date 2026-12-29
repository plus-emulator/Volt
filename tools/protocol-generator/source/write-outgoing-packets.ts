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
};

const writeFieldType = (type: string): string => {
  const outgoingType = OUTGOING_TYPES[type];
  if (!outgoingType) throw new Error(`Outgoing packets cannot hold a field of type ${type}`);
  return outgoingType;
};

const nameWriter = (type: string): string => `write${capitalize(type).replace('[]', 'List')}`;

const writeOutgoingPacket = (name: string, { fields, header }: Packet): string => {
  const entries = Object.entries(fields);
  const parameters =
    entries.length === 0
      ? ''
      : `packet: { ${entries.map(([field, type]) => `readonly ${field}: ${writeFieldType(type)}`).join('; ')} }`;
  const writes = entries.map(([field, type]) => `.${nameWriter(type)}(packet.${field})`).join('');
  return `export const encode${capitalize(name)} = (${parameters}): Uint8Array<ArrayBuffer> => new PacketWriter(${header})${writes}.finish();`;
};

export const writeOutgoingPackets = ({ build, outgoing }: PacketSchema): string =>
  [
    "import { PacketWriter, type SpokenText } from '../packet-writer.ts';",
    `export const PROTOCOL_BUILD = '${build}';`,
    ...Object.entries(outgoing).map(([name, packet]) => writeOutgoingPacket(name, packet)),
  ].join('\n\n');
