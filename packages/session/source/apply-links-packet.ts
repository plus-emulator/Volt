import type { LinkOperation, WiredLinks } from '@volt/world';
import { createPanelApplier, type PacketByKind } from './packet-appliers.ts';

const OPERATIONS: ReadonlyMap<number, LinkOperation> = new Map([
  [1, 'choose'],
  [2, 'create'],
  [3, 'rename'],
  [4, 'delete'],
  [5, 'listConnections'],
]);

const applyAnswer = (links: WiredLinks, packet: PacketByKind['linkAnswered']): void => {
  const { choice, furnitureId, networks, problem } = packet;
  const operation = OPERATIONS.get(packet.operation) ?? 'choose';
  links.change(furnitureId, { ...choice, ...(choice && { networks }), answer: { operation, problem } });
};

export const applyLinksPacket = createPanelApplier<WiredLinks>({
  linkOpened: (links, { furnitureId }) => links.offer(furnitureId),
  linkListed: (links, { furnitureId, isHearingOwnRoom, networkId, networks }) =>
    links.change(furnitureId, { isHearingOwnRoom, networkId, networks }),
  linkAnswered: applyAnswer,
  linkConnectionsListed: (links, { connections, networkId }) => links.listConnections(networkId, connections),
  linkNetworkRemoved: (links, { networkId }) => links.forgetNetwork(networkId),
});
