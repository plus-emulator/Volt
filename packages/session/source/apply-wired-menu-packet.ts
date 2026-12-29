import type { WiredMenu, WiredMenuRefusal } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const REFUSALS: ReadonlyMap<number, WiredMenuRefusal> = new Map([
  [2, 'noHolders'],
  [3, 'noHoldings'],
  [4, 'unknownPlayer'],
  [7, 'ownerOnly'],
]);

const WIRED_MENU_PACKET_APPLIERS: PacketAppliers<WiredMenu> = {
  wiredLoadMeasured: (menu, packet) =>
    menu.show({
      load: {
        cost: { amount: packet.cost, limit: packet.mostCost },
        isHeavy: packet.isHeavy,
        floorFurniture: { amount: packet.floorFurniture, limit: packet.mostFloorFurniture },
        wallFurniture: { amount: packet.wallFurniture, limit: packet.mostWallFurniture },
        furnitureVariables: { amount: packet.furnitureVariables, limit: packet.mostFurnitureVariables },
        playerVariables: { amount: packet.playerVariables, limit: packet.mostPlayerVariables },
        roomVariables: { amount: packet.roomVariables, limit: packet.mostRoomVariables },
      },
    }),
  wiredFaultsListed: (menu, { faults }) =>
    menu.show({
      faults: faults.map(({ category, count, millisecondsAgo, name }) => ({
        name,
        isWarning: category === 'WARNING',
        count,
        happenedAt: millisecondsAgo < 0 ? undefined : Date.now() - millisecondsAgo,
      })),
    }),
  roomLogListed: (menu, { lineCount, lines, pageNumber, pageSize }) =>
    menu.show({ roomLog: { total: lineCount, pageNumber, pageSize, lines } }),
  wiredSettingsShown: (menu, { changers, readers, timeZone }) =>
    menu.show({ roomSettings: { changers, readers, timeZone } }),
  wiredHoldersListed: (menu, { holders, variable }) =>
    menu.show({
      holders: {
        variableId: variable.id,
        values: new Map(holders.map(({ holderId, value }) => [holderId, value])),
      },
    }),
  holdingsListed: (menu, { holdingCount, holdings, pageNumber, pageSize, variableId }) =>
    menu.show({ holdings: { variableId, total: holdingCount, pageNumber, pageSize, holdings } }),
  playerHoldingsListed: (menu, { accountId, figure, holdings, name }) =>
    menu.show({
      playerHoldings: {
        accountId,
        name,
        figure,
        values: new Map(holdings.map((holding) => [holding.variableId, holding])),
      },
    }),
  wiredObjectInspected: (menu, { inspected }) => menu.show({ inspected }),
  wiredMenuRefused: (menu, { reason }) => menu.show({ refusal: REFUSALS.get(reason) ?? 'failed' }),
};

export const applyWiredMenuPacket = <Kind extends keyof PacketByKind>(
  menu: WiredMenu,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => WIRED_MENU_PACKET_APPLIERS[kind]?.(menu, packet, performance.now());
