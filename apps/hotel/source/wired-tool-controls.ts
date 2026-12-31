import type { HotelControls, WiredMenuControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { keepLoaded } from './keep-loaded.ts';
import { loadMessageTexts } from './message-texts.ts';
import { offerInspection } from './offer-inspection.ts';
import { createTraxControls } from './trax-controls.ts';
import { createWiredChestControls } from './wired-chest-controls.ts';
import { createWiredControls } from './wired-controls.ts';
import { createWiredRoomControls } from './wired-room-controls.ts';

const REMOVAL_TEXT = 'Wired forgets this variable and everything it kept, and the boxes that use it lose it.';

const askBeforeRemovingVariables = ({ contributions, session, world }: ControlSources): void => {
  const { removal } = world.wiredRoom;
  let removeQuestion: (() => void) | undefined;
  removal.subscribe(() => {
    removeQuestion?.();
    removeQuestion = undefined;
    const { furniture } = removal;
    if (!furniture) return;
    removeQuestion = contributions.questions.add({
      id: 'variable-removal',
      title: 'Pick up this variable?',
      text: REMOVAL_TEXT,
      acceptTitle: 'Pick it up',
      declineTitle: { key: 'generic.cancel' },
      field: undefined,
      onAnswer: (answer) => {
        removal.forget();
        if (answer !== undefined) session.furniture.pickUpVariable(furniture);
      },
    });
  });
};

export const createWiredToolControls = (
  sources: ControlSources,
  { preferences, locateImage }: Pick<WiredMenuControls, 'preferences' | 'locateImage'>,
): Pick<HotelControls, 'wired' | 'wiredChests' | 'wiredMenu' | 'wiredRoom'> => {
  const { session, settings, stage, world } = sources;
  const loadTexts = keepLoaded(() => loadMessageTexts(`${settings.assetUrl}/packed/wired-texts.txt`));
  const art = { loadTexts, pictureArtUrl: `${settings.assetUrl}/packed/pictures` };
  const wiredChests = createWiredChestControls(sources, { loadTexts, locateImage });
  askBeforeRemovingVariables(sources);
  offerInspection(sources);
  return {
    wired: createWiredControls(session.panelCommands.wired, {
      ...world,
      ...art,
      trax: createTraxControls(sources),
      followLink: stage.links.follow,
      loadCarriedItemTitles: () => loadMessageTexts(`${settings.assetUrl}/packed/carried-item-titles.txt`),
      requestGroups: session.panelCommands.groups.requestOwn,
    }),
    wiredChests,
    wiredRoom: createWiredRoomControls(world.wiredRoom, session, art),
    wiredMenu: {
      menu: world.wiredMenu,
      wired: world.wired,
      room: world.room,
      commands: session.panelCommands.wiredMenu,
      picking: stage.picking,
      preferences,
      chests: wiredChests,
      checkVariables: session.panelCommands.wired.checkVariables,
      selection: stage.selection,
      locateImage,
      view: stage.view,
      loadFurniturePainter: stage.building.loadFurniturePainter,
      loadTexts,
      openProfile: session.profile.open,
      openHoldingsHelp: settings.habboPagesUrl ? () => stage.links.follow('habbopages/wct_uservars') : undefined,
      showNotice: (text) => world.announcements.add({ kind: 'notice', text, imageUrl: undefined, onPress: undefined }),
    },
  };
};
