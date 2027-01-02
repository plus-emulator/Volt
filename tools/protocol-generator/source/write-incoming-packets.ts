import type { Packet, PacketSchema } from './packet-schema.ts';

type Fields = Packet['fields'];

const LIST_SUFFIX = '[]';
const HOTEL = 'hotel';
const PANEL = 'panel';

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
  DailyQuest: '../daily-quest.ts',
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
  OptionalPackagedPet: '../packaged-pet.ts',
  OptionalRider: '../roller-rider.ts',
  OptionalText: '../optional-text.ts',
  OwnMarketOffer: '../own-market-offer.ts',
  OwnedFurniture: '../owned-furniture.ts',
  PendingCaseAnswer: '../pending-case.ts',
  PictureOption: '../picture-value.ts',
  PictureValue: '../picture-value.ts',
  Quest: '../quest.ts',
  RewardTrack: '../reward-track.ts',
  RoomListing: '../room-listing.ts',
  StackingChanges: '../stacking-changes.ts',
  StoredFurniture: '../stored-furniture.ts',
  TradeSide: '../trade-side.ts',
  TrailingText: '../trailing-text.ts',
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

const writeImports = (structures: readonly string[], prefix = ''): string =>
  structures
    .flatMap((structure) => {
      const path = HANDWRITTEN_STRUCTURES[structure];
      return path ? [`import ${prefix === '' ? 'type ' : ''}{ ${prefix}${structure} } from '${path}';`] : [];
    })
    .join('\n');

const writePacketUnion = (name: string, packetNames: readonly string[]): string =>
  `export type ${name} = ${packetNames.map((packetName) => `${capitalize(packetName)}Packet`).join(' | ')};`;

export const writeIncomingTypes = ({ incoming, structures, panelPackets }: PacketSchema): string =>
  [
    writeImports(Object.keys(HANDWRITTEN_STRUCTURES)),
    ...Object.entries(structures).map(([name, fields]) => writeInterface(name, fields)),
    ...Object.entries(incoming).map(([name, { fields }]) => writeInterface(`${capitalize(name)}Packet`, fields, name)),
    writePacketUnion('IncomingPacket', Object.keys(incoming)),
    writePacketUnion(
      'PanelPacket',
      panelPackets.filter((name) => name in incoming),
    ),
  ].join('\n\n');

const listFieldTypes = (packets: readonly Fields[]): readonly string[] =>
  packets.flatMap((fields) => Object.values(fields).map((type) => type.replace(LIST_SUFFIX, '')));

const collectStructures = (packets: readonly Fields[], structures: PacketSchema['structures']): ReadonlySet<string> => {
  const names = new Set(listFieldTypes(packets));
  for (const name of names) for (const type of listFieldTypes([structures[name] ?? {}])) names.add(type);
  return names;
};

const writeStructureReader = (name: string, fields: Packet['fields'], isExported: boolean): string =>
  `${isExported ? 'export ' : ''}const read${name} = (${Object.keys(fields).length > 0 ? 'reader' : '_reader'}: PacketReader): ${name} => ({ ${writeFieldReads(fields)} });`;

const writePacketReader = ([name, { fields, header }]: readonly [string, Packet]): string =>
  `[${header}, (${Object.keys(fields).length > 0 ? 'reader' : ''}) => ({ kind: '${name}', ${writeFieldReads(fields)} })],`;

interface ReaderGroup {
  readonly mapName: string;
  readonly packets: readonly (readonly [string, Packet])[];
  readonly structures: ReadonlySet<string>;
  readonly importedStructures: ReadonlySet<string>;
  readonly exportedStructures: ReadonlySet<string>;
}

const writeReaders = (schema: PacketSchema, group: ReaderGroup): string => {
  const { exportedStructures, importedStructures, mapName, packets, structures } = group;
  const ownStructures = Object.entries(schema.structures).filter(
    ([name]) => structures.has(name) && !importedStructures.has(name),
  );
  const usedTypes = new Set(
    listFieldTypes([...packets.map(([, { fields }]) => fields), ...ownStructures.map(([, fields]) => fields)]),
  );
  const importedReaders = Object.keys(schema.structures)
    .filter((name) => importedStructures.has(name) && usedTypes.has(name))
    .map((name) => `read${name}`);
  return [
    [
      writeImports(
        Object.keys(HANDWRITTEN_STRUCTURES).filter((name) => usedTypes.has(name)),
        'read',
      ),
      "import type { PacketReader } from '../packet-reader.ts';",
      `import type { ${[...ownStructures.map(([name]) => name), 'IncomingPacket'].join(', ')} } from './incoming-packets.ts';`,
      ...(importedReaders.length > 0 ? [`import { ${importedReaders.join(', ')} } from './incoming-readers.ts';`] : []),
    ].join('\n'),
    ...ownStructures.map(([name, fields]) => writeStructureReader(name, fields, exportedStructures.has(name))),
    'type IncomingPacketReader = (reader: PacketReader) => IncomingPacket;',
    `export const ${mapName}: ReadonlyMap<number, IncomingPacketReader> = new Map<number, IncomingPacketReader>([`,
    ...packets.map(writePacketReader),
    ']);',
  ].join('\n\n');
};

const NO_STRUCTURES: ReadonlySet<string> = new Set();

export const writeIncomingReaders = (
  schema: PacketSchema,
): Readonly<Record<'incoming-readers.ts' | 'panel-readers.ts', string>> => {
  const { [HOTEL]: hotelPackets = [], [PANEL]: panelPackets = [] } = Object.groupBy(
    Object.entries(schema.incoming),
    ([name]) => (schema.panelPackets.includes(name) ? PANEL : HOTEL),
  );
  const collect = (packets: typeof hotelPackets) =>
    collectStructures(
      packets.map(([, { fields }]) => fields),
      schema.structures,
    );
  const hotelStructures = collect(hotelPackets);
  const panelStructures = collect(panelPackets);
  return {
    'incoming-readers.ts': [
      writeReaders(schema, {
        mapName: 'INCOMING_PACKET_READERS',
        packets: hotelPackets,
        structures: hotelStructures,
        importedStructures: NO_STRUCTURES,
        exportedStructures: panelStructures,
      }),
      `export const PANEL_PACKET_HEADERS: ReadonlySet<number> = new Set([${panelPackets.map(([, { header }]) => header).join(', ')}]);`,
    ].join('\n\n'),
    'panel-readers.ts': writeReaders(schema, {
      mapName: 'PANEL_PACKET_READERS',
      packets: panelPackets,
      structures: panelStructures,
      importedStructures: hotelStructures,
      exportedStructures: NO_STRUCTURES,
    }),
  };
};
