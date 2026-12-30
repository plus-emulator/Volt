import type { FurnitureLabel as SentLabel } from '@volt/protocol';
import type { FurnitureLabel, Labels } from '@volt/world';
import { LABEL_AUDIENCES } from './label-audiences.ts';
import { createApplier } from './packet-appliers.ts';

const readLabel = ({ audience, color, furnitureId, isAlwaysOpen, text }: SentLabel): FurnitureLabel => ({
  furnitureId,
  text,
  color,
  isForEveryone: audience === LABEL_AUDIENCES.everyone,
  isAlwaysOpen,
});

export const applyLabelsPacket = createApplier<Labels>({
  labelsListed: (labels, packet) => labels.replace(packet.labels.map(readLabel)),
  labelsChanged: (labels, { changed, removedIds }) => labels.change(changed.map(readLabel), removedIds),
});
