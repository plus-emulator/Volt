import type { NavigatorControls } from './navigator-controls.ts';

export const createHelpOpener = (
  { openHelpPage }: Pick<NavigatorControls, 'openHelpPage'>,
  page: string,
): (() => void) | undefined => openHelpPage && (() => openHelpPage(page));
