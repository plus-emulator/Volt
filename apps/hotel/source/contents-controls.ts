import type { ContentsControls, FigureControls, PanelName } from '@volt/interface';
import type { RoomScene } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import type { Catalogue, FurnitureContents, Purse, Room, VideoScreen } from '@volt/world';
import type { HotelSettings } from './hotel-settings.ts';
import { createFurnitureFinder, type FurnitureNames } from './furniture-names.ts';
import type { FurnitureUser } from './furniture-user.ts';
import { createGateFigureControls } from './gate-figure-controls.ts';
import { keepLoaded } from './keep-loaded.ts';
import type { ArtSources } from './room-art.ts';

interface ContentsSources {
  readonly artSources: ArtSources;
  readonly catalogue: Catalogue;
  readonly contents: FurnitureContents;
  readonly figure: FigureControls;
  readonly purse: Purse;
  readonly room: Room;
  readonly session: HotelSession;
  readonly settings: Pick<HotelSettings, 'imageUrl'>;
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

const createFigureDresser = ({
  artSources,
  figure,
  room,
}: Pick<ContentsSources, 'artSources' | 'figure' | 'room'>): ContentsControls['loadDressedFigure'] => {
  const loadDresser = keepLoaded(async (forget) => {
    const stop = room.subscribe(({ kind }) => {
      if (kind !== 'cleared') return;
      stop();
      forget();
    });
    const { loadFigureDresser } = await import('./load-figure-dresser.ts');
    return loadFigureDresser(artSources);
  });
  return async (typeId) => {
    const dress = await loadDresser();
    const { details } = figure.player;
    return details ? (dress(details, typeId) ?? details.figure) : '';
  };
};

export const createContentsControls = (sources: ContentsSources): ContentsControls => {
  const { catalogue, figure, openPanel, purse, room, scene, session, settings, user } = sources;
  const { names } = sources.artSources;
  const { contents, furnitureSettings, workbench } = session.panelCommands;
  return {
    contents: sources.contents,
    settings: furnitureSettings,
    workbench,
    writeNote: contents.writeNote,
    removeNote: contents.removeNote,
    switchMoodLight: contents.switchMoodLight,
    changeMoodLight: contents.changeMoodLight,
    previewMoodLight: (preset) => scene.previewLight(preset),
    redeemCredits: contents.redeemCredits,
    openGift: contents.openGift,
    openRecyclerBox: contents.openRecyclerBox,
    giveBack: (recipientName) => {
      catalogue.chooseRecipient(recipientName);
      openPanel('catalogue');
    },
    consumeFurniture: user.consume,
    loadFigureRules: figure.loadFigureRules,
    loadDressedFigure: createFigureDresser(sources),
    unpackPet: contents.unpackPet,
    answerFriendLock: contents.answerFriendLock,
    releaseMysteryBox: contents.releaseMysteryBox,
    readMysteryKeys: () => purse.mysteryKeys,
    locateImage: (path) => `${settings.imageUrl}/${path}`,
    videoScreen: sources.videoScreen,
    chooseVideo: contents.chooseVideo,
    skipVideo: contents.skipVideo,
    switchFurniture: (furnitureId) => session.furniture.use({ kind: 'floor', id: furnitureId }),
    loadFurnitureFinder: async () => createFurnitureFinder(await names),
    loadColorNumber: async (typeId) => (await names).floor.get(typeId)?.colorNumber ?? 0,
    loadRecolorPalette: createPaletteLoader(names),
    openGateFigure: createGateFigureControls({ figure, room, settings: furnitureSettings }),
  };
};
