import type { Packet, PacketSchema } from './packet-schema.ts';

const LIST_SUFFIX = '[]';

const SCALAR_TYPES: Readonly<Record<string, string>> = {
  boolean: 'boolean',
  byte: 'number',
  decimal: 'number',
  double: 'number',
  float: 'number',
  integer: 'number',
  long: 'number',
  longString: 'string',
  short: 'number',
  string: 'string',
};

const HANDWRITTEN_STRUCTURES: Readonly<Record<string, string>> = {
  ArenaEvent: '../arena-event.ts',
  ArenaRecord: '../arena-record.ts',
  AvatarDetails: '../avatar-details.ts',
  CatalogueProduct: '../catalogue-product.ts',
  CataloguePromotion: '../catalogue-promotion.ts',
  ChatRecord: '../chat-record.ts',
  CompletedTransaction: '../completed-transaction.ts',
  CinematicOrder: '../cinematic-order.ts',
  Friend: '../friend.ts',
  FriendChange: '../friend-change.ts',
  FurnitureState: '../furniture-state.ts',
  GroupInvitationAnswer: '../group-invitation.ts',
  GroupInvitationChange: '../group-invitation.ts',
  GroupList: '../group-list.ts',
  GroupMember: '../group-member.ts',
  HashedVariable: '../wired-variable.ts',
  InspectedObject: '../inspected-object.ts',
  MarketFurniture: '../market-furniture.ts',
  MessageContent: '../message-content.ts',
  LongNumber: '../long-number.ts',
  MoodLightSettings: '../mood-light-settings.ts',
  OptionalLinkChoice: '../link-choice.ts',
  OptionalRider: '../roller-rider.ts',
  OptionalText: '../optional-text.ts',
  OwnMarketOffer: '../own-market-offer.ts',
  OwnedFurniture: '../owned-furniture.ts',
  PictureOption: '../picture-value.ts',
  PictureValue: '../picture-value.ts',
  Quest: '../quest.ts',
  RewardTrack: '../reward-track.ts',
  RoomListing: '../room-listing.ts',
  StackingChanges: '../stacking-changes.ts',
  StoredFurniture: '../stored-furniture.ts',
  TradeSide: '../trade-side.ts',
  WarehousePlacement: '../warehouse-placement.ts',
  WiredContext: '../wired-context.ts',
  WiredContract: '../wired-contract.ts',
  WiredMove: '../wired-move.ts',
  WiredTradeTerms: '../wired-trade-terms.ts',
  WiredVariable: '../wired-variable.ts',
  WiredScreen: '../wired-screen.ts',
};

export const capitalize = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);

const writeType = (type: string): string =>
  type.endsWith(LIST_SUFFIX)
    ? `readonly ${writeType(type.slice(0, -LIST_SUFFIX.length))}[]`
    : (SCALAR_TYPES[type] ?? type);

const writeRead = (type: string): string => {
  if (type.endsWith(LIST_SUFFIX)) {
    const entryType = type.slice(0, -LIST_SUFFIX.length);
    const readEntry = SCALAR_TYPES[entryType]
      ? `(entry) => ${writeRead(entryType).replace('reader', 'entry')}`
      : `read${entryType}`;
    return `reader.readList(${readEntry})`;
  }
  return SCALAR_TYPES[type] ? `reader.read${capitalize(type)}()` : `read${type}(reader)`;
};

const writeInterface = (name: string, fields: Packet['fields'], kind?: string): string =>
  [
    `export interface ${name} {`,
    ...(kind ? [`readonly kind: '${kind}';`] : []),
    ...Object.entries(fields).map(([field, type]) => `readonly ${field}: ${writeType(type)};`),
    '}',
  ].join('\n');

const writeFieldReads = (fields: Packet['fields']): string =>
  Object.entries(fields)
    .map(([field, type]) => `${field}: ${writeRead(type)},`)
    .join('\n');

const writeImports = (prefix: string): string =>
  Object.entries(HANDWRITTEN_STRUCTURES)
    .map(([structure, path]) => `import ${prefix === '' ? 'type ' : ''}{ ${prefix}${structure} } from '${path}';`)
    .join('\n');

export const writeIncomingTypes = ({ incoming, structures }: PacketSchema): string =>
  [
    writeImports(''),
    ...Object.entries(structures).map(([name, fields]) => writeInterface(name, fields)),
    ...Object.entries(incoming).map(([name, { fields }]) => writeInterface(`${capitalize(name)}Packet`, fields, name)),
    `export type IncomingPacket = ${Object.keys(incoming)
      .map((name) => `${capitalize(name)}Packet`)
      .join(' | ')};`,
  ].join('\n\n');

export const writeIncomingReaders = ({ incoming, structures }: PacketSchema): string =>
  [
    [
      writeImports('read'),
      "import type { PacketReader } from '../packet-reader.ts';",
      `import type { ${[...Object.keys(structures), 'IncomingPacket'].join(', ')} } from './incoming-packets.ts';`,
    ].join('\n'),
    ...Object.entries(structures).map(
      ([name, fields]) =>
        `const read${name} = (${Object.keys(fields).length > 0 ? 'reader' : '_reader'}: PacketReader): ${name} => ({ ${writeFieldReads(fields)} });`,
    ),
    'type IncomingPacketReader = (reader: PacketReader) => IncomingPacket;',
    'export const INCOMING_PACKET_READERS: ReadonlyMap<number, IncomingPacketReader> = new Map<number, IncomingPacketReader>([',
    ...Object.entries(incoming).map(
      ([name, { fields, header }]) =>
        `[${header}, (${Object.keys(fields).length > 0 ? 'reader' : ''}) => ({ kind: '${name}', ${writeFieldReads(fields)} })],`,
    ),
    ']);',
  ].join('\n\n');
