import { readFileSync } from 'node:fs';

type Fields = Readonly<Record<string, string>>;

export interface Packet {
  readonly header: number;
  readonly fields: Fields;
}

export interface PacketSchema {
  readonly build: string;
  readonly structures: Readonly<Record<string, Fields>>;
  readonly incoming: Readonly<Record<string, Packet>>;
  readonly panelPackets: readonly string[];
  readonly outgoing: Readonly<Record<string, Packet>>;
}

const isRecordOf = <Value>(
  value: unknown,
  isValue: (entry: unknown) => entry is Value,
): value is Readonly<Record<string, Value>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && Object.values(value).every(isValue);

const isUnknown = (_value: unknown): _value is unknown => true;
const isString = (value: unknown): value is string => typeof value === 'string';
const isFields = (value: unknown): value is Fields => isRecordOf(value, isString);

const isPacket = (value: unknown): value is Packet =>
  isRecordOf(value, isUnknown) && typeof value['header'] === 'number' && isFields(value['fields']);

const isPacketSchema = (value: unknown): value is PacketSchema =>
  isRecordOf(value, isUnknown) &&
  isString(value['build']) &&
  isRecordOf(value['structures'], isFields) &&
  isRecordOf(value['incoming'], isPacket) &&
  Array.isArray(value['panelPackets']) &&
  value['panelPackets'].every(isString) &&
  isRecordOf(value['outgoing'], isPacket);

const checkHeaders = ({ incoming }: PacketSchema): void => {
  const namesByHeader = Map.groupBy(Object.keys(incoming), (name) => incoming[name]?.header);
  for (const [header, names] of namesByHeader) {
    if (names.length > 1) throw new Error(`Incoming packets share header ${header}: ${names.join(', ')}`);
  }
};

const checkPanelPackets = ({ incoming, outgoing, panelPackets }: PacketSchema): void => {
  const unknownNames = panelPackets.filter((name) => !(name in incoming || name in outgoing));
  if (unknownNames.length > 0) throw new Error(`panelPackets names unknown packets: ${unknownNames.join(', ')}`);
};

export const readPacketSchema = (path: string): PacketSchema => {
  const schema: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (!isPacketSchema(schema)) throw new Error(`${path} is not a packet schema`);
  checkHeaders(schema);
  checkPanelPackets(schema);
  return schema;
};
