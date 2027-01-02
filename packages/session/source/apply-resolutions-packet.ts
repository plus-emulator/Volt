import type { Resolutions } from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import { keepImageName } from './image-names.ts';
import { createPanelApplier } from './packet-appliers.ts';

export const applyResolutionsPacket = createPanelApplier<Resolutions>({
  resolutionsListed: (resolutions, { choices, furnitureId, secondsToFinish }) => {
    if (choices.length === 0) return;
    resolutions.open({
      kind: 'offer',
      furnitureId,
      choices: choices.map(({ badgeCode, state, ...choice }) => ({
        ...choice,
        badgeCode: keepImageName(badgeCode),
        refusal: state === 0 ? undefined : state,
      })),
      endsAt: addSeconds(Date.now(), secondsToFinish),
    });
  },
  resolutionProgressed: (resolutions, { badgeCode, secondsLeft, ...progress }) =>
    resolutions.open({
      ...progress,
      kind: 'progress',
      badgeCode: keepImageName(badgeCode),
      endsAt: addSeconds(Date.now(), secondsLeft),
    }),
  resolutionCompleted: (resolutions, { badgeCode }) => resolutions.complete(keepImageName(badgeCode)),
});
