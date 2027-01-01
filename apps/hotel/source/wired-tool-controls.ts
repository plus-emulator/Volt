import type { HotelControls, WiredControls, WiredMenuControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { offerInspection } from './offer-inspection.ts';
import { createTraxControls } from './trax-controls.ts';
import { createWiredChestControls } from './wired-chest-controls.ts';
import { createWiredControls } from './wired-controls.ts';
import { createWiredRoomControls } from './wired-room-controls.ts';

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
      title: { key: 'wiredfurni.variables.pickup.title' },
      text: { key: 'wiredfurni.variables.pickup.body' },
      acceptTitle: { key: 'generic.ok' },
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
  preferences: WiredMenuControls['preferences'],
): Pick<HotelControls, 'wired' | 'wiredChests' | 'wiredMenu' | 'wiredRoom'> => {
  const { locateImage, session, settings, stage, texts, world } = sources;
  const { loadWiredTexts: loadTexts } = texts;
  const art = { loadTexts, pictureArtUrl: `${settings.assetUrl}/packed/pictures` };
  const announce: WiredControls['announce'] = (news) => world.announcements.add({ kind: 'wired', news });
  const wiredChests = createWiredChestControls(sources);
  askBeforeRemovingVariables(sources);
  offerInspection(sources);
  return {
    wired: createWiredControls(session.panelCommands.wired, {
      ...world,
      ...art,
      announce,
      trax: createTraxControls(sources),
      followLink: stage.links.follow,
      loadCarriedItemTitles: texts.loadCarriedItemTitles,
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
      announce,
    },
  };
};
