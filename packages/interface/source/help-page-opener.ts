import type { HotelControls } from './hotel-controls.ts';

export const createHelpOpener = (
  { openHelpPage }: Pick<HotelControls, 'openHelpPage'>,
  page: string,
): (() => void) | undefined => openHelpPage && (() => openHelpPage(page));
