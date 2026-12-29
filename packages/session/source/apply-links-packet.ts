import type { LinkOperation, WiredLinks } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const OPERATIONS: ReadonlyMap<number, LinkOperation> = new Map([
  [1, 'choose'],
  [2, 'create'],
  [3, 'rename'],
  [4, 'delete'],
  [5, 'listConnections'],
]);

const applyAnswer = (links: WiredLinks, packet: PacketByKind['linkAnswered']): void => {
  const { choice, furnitureId, networks, problem, removedNetworkId } = packet;
  const operation = OPERATIONS.get(packet.operation) ?? 'choose';
  links.change(furnitureId, { ...choice, ...(choice && { networks }), answer: { operation, problem } });
  if (removedNetworkId !== '') links.forgetNetwork(removedNetworkId);
};

const LINK_PACKET_APPLIERS: PacketAppliers<WiredLinks> = {
  linkOpened: (links, { furnitureId }) => links.offer(furnitureId),
  linkListed: (links, { furnitureId, isHearingOwnRoom, networkId, networks }) =>
    links.change(furnitureId, { isHearingOwnRoom, networkId, networks }),
  linkAnswered: applyAnswer,
  linkConnectionsListed: (links, { connections, networkId }) => links.listConnections(networkId, connections),
  linkNetworkRemoved: (links, { networkId }) => links.forgetNetwork(networkId),
};

export const applyLinksPacket = <Kind extends keyof PacketByKind>(
  links: WiredLinks,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => LINK_PACKET_APPLIERS[kind]?.(links, packet, performance.now());
