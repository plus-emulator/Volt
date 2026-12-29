import type { FurnitureContents, MoodLightPreset } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

export const SURFACES_COVERAGE = 2;
const NOTE = /^(?:([\da-f]{6})(?: |$))?(.*)$/is;
const DEFAULT_NOTE_COLOR = 'FFFF33';
const WALL_PRODUCT = /^[iw]/i;

const readColor = (color: string): number => Number(color.replace('#', '0x')) || 0;

const CONTENTS_PACKET_APPLIERS: PacketAppliers<FurnitureContents> = {
  noteOpened: (contents, { content, furnitureId }) => {
    const [, color = DEFAULT_NOTE_COLOR, text = ''] = NOTE.exec(content) ?? [];
    contents.show({ kind: 'note', furnitureId: Number(furnitureId), color, text });
  },
  moodLightOpened: (contents, { furnitureId, settings }) =>
    contents.show({
      kind: 'moodLight',
      furnitureId,
      presetNumber: settings.presetNumber,
      presets: settings.presets.map(
        ({ color, coverage, intensity, number }): MoodLightPreset => ({
          number,
          isForSurfacesOnly: coverage === SURFACES_COVERAGE,
          color: readColor(color),
          intensity,
        }),
      ),
    }),
  giftOpened: (contents, { furnitureId, isInRoom, productKind, typeId }) =>
    contents.show({
      kind: 'openedGift',
      furnitureId,
      product: { kind: WALL_PRODUCT.test(productKind) ? 'wall' : 'floor', typeId },
      isInRoom,
    }),
};

export const applyContentsPacket = <Kind extends keyof PacketByKind>(
  contents: FurnitureContents,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => CONTENTS_PACKET_APPLIERS[kind]?.(contents, packet, performance.now());
