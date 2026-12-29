import type { FurnitureContents, FurnitureReference, MoodLightPreset, WorkbenchContent } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

export const SURFACES_COVERAGE = 2;
const NOTE = /^(?:([\da-f]{6})(?: |$))?(.*)$/is;
const DEFAULT_NOTE_COLOR = 'FFFF33';
const UNKNOWN_FURNITURE = 0;
const WALL_PRODUCT = /^[iw]/i;

const readColor = (color: string): number => Number(color.replace('#', '0x')) || 0;

const readProductKind = (productKind: string): FurnitureReference['kind'] =>
  WALL_PRODUCT.test(productKind) ? 'wall' : 'floor';

const updateWorkbench = (contents: FurnitureContents, change: Partial<WorkbenchContent>): void => {
  const { shown } = contents;
  if (shown?.kind === 'workbench') contents.show({ ...shown, ...change });
};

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
      senderName: contents.lastSenderName,
      product: { kind: readProductKind(productKind), typeId },
      isInRoom,
    }),
  friendLockStarted: (contents, { furnitureId }) =>
    contents.show({ kind: 'friendLock', furnitureId, isConfirmed: false }),
  friendLockClosed: (contents) => {
    if (contents.shown?.kind === 'friendLock') contents.close();
  },
  craftablesListed: (contents, { craftables, ingredients }) => updateWorkbench(contents, { craftables, ingredients }),
  recipeDescribed: (contents, { ingredients }) => updateWorkbench(contents, { recipe: ingredients }),
  recipesCounted: (contents, mixture) => updateWorkbench(contents, { mixture }),
  craftingFinished: (contents, { isSuccessful, product }) =>
    updateWorkbench(contents, { outcome: { madeClassName: isSuccessful ? product.className : undefined } }),
  mysteryBoxWaits: (contents) => contents.show({ kind: 'mysteryBox', furnitureId: UNKNOWN_FURNITURE }),
  mysteryBoxReleased: (contents) => {
    if (contents.shown?.kind === 'mysteryBox') contents.close();
  },
  mysteryPrizeWon: (contents, { productKind, typeId }) =>
    contents.show({
      kind: 'openedGift',
      furnitureId: UNKNOWN_FURNITURE,
      senderName: '',
      product: { kind: readProductKind(productKind), typeId },
      isInRoom: false,
    }),
  videoStarted: (contents, { furnitureId, videoId }) => {
    const { shown } = contents;
    if (shown?.kind === 'video' && shown.furnitureId === furnitureId) contents.show({ ...shown, videoId });
  },
  videosListed: (contents, { furnitureId, videos }) => {
    const { shown } = contents;
    if (shown?.kind === 'video' && shown.furnitureId === furnitureId) contents.show({ ...shown, videos });
  },
};

export const applyContentsPacket = <Kind extends keyof PacketByKind>(
  contents: FurnitureContents,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => CONTENTS_PACKET_APPLIERS[kind]?.(contents, packet, performance.now());
