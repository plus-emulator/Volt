import { type Announcements, failCrafting, type FurnitureContents } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

interface FailureWorld {
  readonly announcements: Announcements;
  readonly contents: FurnitureContents;
}

const REFUSED_MIXTURE = 1303;
const REFUSED_COUNT = 1304;
const NO_RECIPE = { isComplete: false, otherRecipeCount: 0 };

const refuseCrafting = (contents: FurnitureContents, messageId: number): void => {
  const { shown } = contents;
  if (shown?.kind !== 'workbench') return;
  if (messageId === REFUSED_MIXTURE && shown.isCrafting) contents.show(failCrafting(shown));
  if (messageId === REFUSED_COUNT && !shown.mixture) contents.show({ ...shown, mixture: NO_RECIPE });
};

export const applyServerFailurePacket = createPanelApplier<FailureWorld>({
  serverFailed: ({ announcements, contents }, { errorCode, messageId }) => {
    refuseCrafting(contents, messageId);
    announcements.add({ kind: 'serverFailed', errorCode });
  },
});
