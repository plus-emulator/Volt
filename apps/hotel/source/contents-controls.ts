import type { ContentsControls, FigureControls, PanelName } from '@volt/interface';
import type { RoomScene } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import type { Catalogue, Room } from '@volt/world';
import { createFurnitureFinder, type FurnitureNames } from './furniture-names.ts';
import type { FurnitureUser } from './furniture-user.ts';
import { createGateFigureControls } from './gate-figure-controls.ts';
import type { ArtSources } from './room-art.ts';

interface ContentsSources {
  readonly artSources: ArtSources;
  readonly catalogue: Catalogue;
  readonly figure: FigureControls;
  readonly room: Room;
  readonly session: HotelSession;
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

export const createContentsControls = (sources: ContentsSources): ContentsControls => {
  const { catalogue, figure, openPanel, room, scene, session, user } = sources;
  const { names } = sources.artSources;
  const { contents, furniture, furnitureSettings } = session;
  return {
    contents: contents.contents,
    settings: furnitureSettings,
    workbench: contents.workbench,
    writeNote: contents.writeNote,
    removeNote: contents.removeNote,
    switchMoodLight: contents.switchMoodLight,
    changeMoodLight: contents.changeMoodLight,
    previewMoodLight: (preset) => scene.previewLight(preset),
    redeemCredits: contents.redeemCredits,
    openGift: contents.openGift,
    giveBack: (recipientName) => {
      catalogue.chooseRecipient(recipientName);
      openPanel('catalogue');
    },
    consumeFurniture: user.consume,
    loadFigureRules: figure.loadFigureRules,
    loadDressedFigure: async (typeId) => {
      const { loadDressedFigure } = await import('./load-dressed-figure.ts');
      return loadDressedFigure(sources.artSources, figure.player, typeId);
    },
    unpackPet: contents.unpackPet,
    answerFriendLock: contents.answerFriendLock,
    releaseMysteryBox: contents.releaseMysteryBox,
    videoScreen: contents.videoScreen,
    chooseVideo: contents.chooseVideo,
    skipVideo: contents.skipVideo,
    switchFurniture: (furnitureId) => furniture.use({ kind: 'floor', id: furnitureId }),
    loadFurnitureFinder: async () => createFurnitureFinder(await names),
    loadColorNumber: async (typeId) => (await names).floor.get(typeId)?.colorNumber ?? 0,
    loadRecolorPalette: createPaletteLoader(names),
    openGateFigure: createGateFigureControls({ figure, room, settings: furnitureSettings }),
  };
};
