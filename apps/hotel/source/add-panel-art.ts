import type { HotelWorld } from '@volt/session';
import type { Announcement } from '@volt/world';
import { addStylesheet } from './add-stylesheet.ts';

interface PanelSource {
  readonly subscribe: (listener: () => void) => () => void;
}

const addArtWhenShown = <Source extends PanelSource>(
  source: Source,
  hasPanel: (source: Source) => boolean,
  url: string,
): void => {
  const stop = source.subscribe(() => {
    if (!hasPanel(source)) return;
    stop();
    addStylesheet(url);
  });
};

const isAlert = ({ kind }: Announcement): boolean =>
  kind === 'message' || kind === 'closing' || kind === 'reportAnswered';

export const addPanelArt = (world: HotelWorld, packedUrl: string): void => {
  addArtWhenShown(world.announcements, ({ shown }) => shown.some(isAlert), `${packedUrl}/alert.css`);
  addArtWhenShown(world.wired, ({ opened }) => opened !== undefined, `${packedUrl}/wired.css`);
  addArtWhenShown(world.forums, ({ isOpen }) => isOpen, `${packedUrl}/forums.css`);
  addArtWhenShown(world.ownership, ({ occupiedTiles }) => occupiedTiles !== undefined, `${packedUrl}/floor-editor.css`);
  addArtWhenShown(world.contents, ({ shown }) => shown !== undefined, `${packedUrl}/furniture.css`);
  addArtWhenShown(world.hotelNews, ({ bonusRare }) => bonusRare !== undefined, `${packedUrl}/hotel-view.css`);
  addArtWhenShown(world.inventory, ({ furniture }) => furniture !== undefined, `${packedUrl}/inventory.css`);
  addArtWhenShown(
    world.companions,
    (companions) => companions.findOwned('pet') !== undefined || companions.findOwned('bot') !== undefined,
    `${packedUrl}/inventory.css`,
  );
  addArtWhenShown(world.contents, ({ shown }) => shown?.kind === 'gift', `${packedUrl}/furniture-warnings.css`);
  addArtWhenShown(world.contents, ({ shown }) => shown?.kind === 'workbench', `${packedUrl}/crafting.css`);
  addArtWhenShown(
    world.progress,
    ({ achievements, earnings }) => achievements !== undefined || earnings !== undefined,
    `${packedUrl}/progress.css`,
  );
  addArtWhenShown(world.staffDesk, ({ page }) => page !== undefined, `${packedUrl}/staff.css`);
  addArtWhenShown(world.profile, ({ shown }) => shown !== undefined, `${packedUrl}/people.css`);
  addArtWhenShown(world.groups, ({ page }) => page !== undefined, `${packedUrl}/groups.css`);
  addArtWhenShown(world.groups, ({ page }) => page !== undefined, `${packedUrl}/people.css`);
  addArtWhenShown(world.openGroup, ({ details }) => details !== undefined, `${packedUrl}/groups.css`);
  addArtWhenShown(world.openGroup, ({ details }) => details !== undefined, `${packedUrl}/people.css`);
  addArtWhenShown(world.conversations, ({ openFriendId }) => openFriendId !== undefined, `${packedUrl}/people.css`);
  addArtWhenShown(world.room, ({ visitorsAtDoor }) => visitorsAtDoor.length > 0, `${packedUrl}/doorbell.css`);
  addArtWhenShown(world.roomPolls, ({ hasPoll }) => hasPoll, `${packedUrl}/polls.css`);
  addArtWhenShown(world.progress, ({ achievements }) => achievements !== undefined, `${packedUrl}/progress.css`);
  addArtWhenShown(world.friends, ({ isOpen }) => isOpen, `${packedUrl}/friends.css`);
  addArtWhenShown(world.club, ({ payday }) => payday !== undefined, `${packedUrl}/club-center.css`);
  addArtWhenShown(
    world.purse,
    ({ mysteryKeys }) => mysteryKeys.boxColor !== '' || mysteryKeys.keyColor !== '',
    `${packedUrl}/mystery-keys.css`,
  );
};
