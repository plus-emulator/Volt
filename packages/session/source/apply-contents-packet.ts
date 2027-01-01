import { EMPTY_MIXER, type FurnitureContents, type MoodLightPreset, type WorkbenchContent } from '@volt/world';
import { SURFACES_COVERAGE } from './mood-light-coverages.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { readPetNameRefusal } from './read-pet-name-refusal.ts';
import { readProductKind } from './read-product-kind.ts';
import { writePetFigure } from './write-pet-figure.ts';

const NOTE = /^(?:([\da-f]{6})(?: |$))?(.*)$/is;
const DEFAULT_NOTE_COLOR = 'FFFF33';
const UNKNOWN_FURNITURE = 0;

const readColor = (color: string): number => Number(color.replace('#', '0x')) || 0;

const updateWorkbench = (contents: FurnitureContents, change: Partial<WorkbenchContent>): void => {
  const { shown } = contents;
  if (shown?.kind === 'workbench') contents.show({ ...shown, ...change });
};

export const applyContentsPacket = createPanelApplier<FurnitureContents>({
  noteOpened: (contents, { content, furnitureId }) => {
    const [, color = DEFAULT_NOTE_COLOR, text = ''] = NOTE.exec(content) ?? [];
    contents.show({ kind: 'note', furnitureId: Number(furnitureId), color, text });
  },
  poleNoteWanted: (contents, { furnitureId, location }) => contents.show({ kind: 'poleNote', furnitureId, location }),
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
  friendLockStarted: (contents, { furnitureId }) => contents.show({ kind: 'friendLock', furnitureId }),
  friendLockClosed: (contents) => {
    if (contents.shown?.kind === 'friendLock') contents.close();
  },
  craftablesListed: (contents, { craftables, ingredients }) => {
    if (craftables.length > 0 || ingredients.length > 0) updateWorkbench(contents, { craftables, ingredients });
    else if (contents.shown?.kind === 'workbench') contents.close();
  },
  recipeDescribed: (contents, { ingredients }) => updateWorkbench(contents, { recipe: ingredients }),
  recipesCounted: (contents, mixture) => updateWorkbench(contents, { mixture }),
  craftingFinished: (contents, { isSuccessful, product }) =>
    updateWorkbench(contents, {
      ...EMPTY_MIXER,
      outcome: { madeClassName: isSuccessful ? product.className : '' },
    }),
  petPackageOpened: (contents, { furnitureId, pet }) =>
    contents.show({ kind: 'petPackage', furnitureId, figure: pet && writePetFigure(pet), refusal: undefined }),
  petPackageAnswered: (contents, { furnitureId, ...answer }) => {
    const refusal = readPetNameRefusal(answer);
    const { shown } = contents;
    if (shown?.kind !== 'petPackage') return;
    if (refusal) contents.show({ ...shown, furnitureId, refusal });
    else contents.close();
  },
  groupFurnitureDescribed: (contents, group) => contents.describeGroup(group),
  mysteryBoxReleased: (contents) => {
    if (contents.shown?.kind === 'mysteryBox') contents.close();
  },
  mysteryPrizeWon: (contents, { productKind, typeId }) =>
    contents.show({
      kind: 'mysteryPrize',
      furnitureId: UNKNOWN_FURNITURE,
      product: { kind: readProductKind(productKind), typeId },
    }),
});
