import type { ContentsControls, FigureControls, GiftControls, PanelName } from '@volt/interface';
import type { RoomScene } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import type { FurnitureContents, Purse, Room, VideoScreen } from '@volt/world';
import { createFurnitureFinder, type FurnitureNames } from './furniture-names.ts';
import type { FurniturePanel } from './furniture-panel.ts';
import type { FurnitureUser } from './furniture-user.ts';
import { createGateFigureControls } from './gate-figure-controls.ts';
import { keepLoaded } from './keep-loaded.ts';
import type { FigureDresser } from './load-figure-dresser.ts';
import type { ArtSources } from './room-art.ts';

interface ContentsSources {
  readonly artSources: ArtSources;
  readonly gifts: Pick<GiftControls, 'setRecipientName'>;
  readonly contents: FurnitureContents;
  readonly figure: FigureControls;
  readonly furniturePanel: FurniturePanel;
  readonly loadDresser: () => Promise<FigureDresser>;
  readonly purse: Purse;
  readonly room: Room;
  readonly session: HotelSession;
  readonly locateImage: ContentsControls['locateImage'];
  readonly videoScreen: VideoScreen;
  readonly scene: RoomScene;
  readonly user: FurnitureUser;
  readonly openPanel: (name: PanelName) => void;
}

export const createPaletteLoader =
  (names: Promise<FurnitureNames>): ContentsControls['loadRecolorPalette'] =>
  async (typeId) => {
    const { findRecolorPalette } = await import('./recolor-palettes.ts');
    return findRecolorPalette((await names).floor.get(typeId)?.className ?? '');
  };

const createFigureDresser =
  ({ figure, loadDresser }: Pick<ContentsSources, 'figure' | 'loadDresser'>): ContentsControls['loadDressedFigure'] =>
  async (typeId) => {
    const dress = await loadDresser();
    const { details } = figure.player;
    return details ? (dress(details, typeId) ?? details.figure) : '';
  };

const createGiftOpening = (
  contents: HotelSession['panelCommands']['contents'],
): Pick<ContentsControls, 'openGift' | 'takeOpenedGift'> => {
  let openedGiftId: number | undefined;
  return {
    openGift: (furnitureId, wrapping) => {
      openedGiftId = furnitureId;
      contents.openGift(furnitureId, wrapping);
    },
    takeOpenedGift: (furnitureId) => {
      const isOpened = furnitureId === openedGiftId;
      if (isOpened) openedGiftId = undefined;
      return isOpened;
    },
  };
};

export const createContentsControls = (sources: ContentsSources): ContentsControls => {
  const { figure, furniturePanel, gifts, openPanel, purse, room, scene, session, user } = sources;
  const { names } = sources.artSources;
  const { contents, furnitureSettings, workbench } = session.panelCommands;
  return {
    contents: sources.contents,
    opened: furniturePanel.opened,
    close: furniturePanel.close,
    closeGroup: contents.closeGroup,
    settings: furnitureSettings,
    workbench,
    writeNote: contents.writeNote,
    removeNote: contents.removeNote,
    switchMoodLight: contents.switchMoodLight,
    changeMoodLight: contents.changeMoodLight,
    previewMoodLight: (preset) => scene.previewLight(preset),
    redeemCredits: contents.redeemCredits,
    ...createGiftOpening(contents),
    giveBack: (recipientName) => {
      gifts.setRecipientName(recipientName);
      openPanel('catalogue');
    },
    consumeFurniture: user.consume,
    loadFigureRules: figure.loadFigureRules,
    loadDressedFigure: createFigureDresser(sources),
    unpackPet: contents.unpackPet,
    answerFriendLock: contents.answerFriendLock,
    releaseMysteryBox: contents.releaseMysteryBox,
    readMysteryKeys: () => purse.mysteryKeys,
    locateImage: sources.locateImage,
    videoScreen: sources.videoScreen,
    chooseVideo: contents.chooseVideo,
    skipVideo: contents.skipVideo,
    switchFurniture: (furnitureId) => session.furniture.use({ kind: 'floor', id: furnitureId }),
    loadFurnitureFinder: keepLoaded(async () => createFurnitureFinder(await names)),
    loadColorNumber: async (typeId) => (await names).floor.get(typeId)?.colorNumber ?? 0,
    loadRecolorPalette: createPaletteLoader(names),
    openGateFigure: createGateFigureControls({ figure, room, settings: furnitureSettings }),
  };
};
