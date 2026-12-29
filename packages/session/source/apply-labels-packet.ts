import type { FurnitureLabel as SentLabel } from '@volt/protocol';
import type { FurnitureLabel, Labels } from '@volt/world';
import { LABEL_AUDIENCES } from './label-commands.ts';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const readLabel = ({ audience, color, furnitureId, isAlwaysOpen, text }: SentLabel): FurnitureLabel => ({
  furnitureId,
  text,
  color,
  isForEveryone: audience === LABEL_AUDIENCES.everyone,
  isAlwaysOpen,
});

const LABEL_PACKET_APPLIERS: PacketAppliers<Labels> = {
  labelsListed: (labels, packet) => labels.replace(packet.labels.map(readLabel)),
  labelsChanged: (labels, { changed, removedIds }) => labels.change(changed.map(readLabel), removedIds),
};

export const applyLabelsPacket = <Kind extends keyof PacketByKind>(
  labels: Labels,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => LABEL_PACKET_APPLIERS[kind]?.(labels, packet, performance.now());
