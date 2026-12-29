import type { WiredScreens } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

const REFUSED_INPUT = 2;

export const applyScreensPacket = createApplier<WiredScreens>({
  wiredEnvironmentChanged: (screens, { hasScreens }) => screens.expectScreens(hasScreens),
  screenShown: (screens, { screen }) => screens.show(screen),
  screenClosed: (screens, { furnitureId }) => screens.close(furnitureId),
  screenInputAnswered: (screens, { furnitureId, result }) => {
    if (result === REFUSED_INPUT) screens.close(furnitureId);
  },
  screenSetupOffered: (screens, { furnitureId }) => screens.offerSetup(furnitureId),
  screenSetupOpened: (screens, { screen }) => screens.openSetup(screen),
  screenSetupAnswered: (screens, { furnitureId, problem }) => screens.answerSetup(furnitureId, problem),
});
