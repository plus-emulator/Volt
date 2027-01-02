import type { BundleLoader } from '@volt/assets';
import type { FurnitureDescriber } from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import { loadFurnitureNames } from './hotel-files/furniture-names.ts';
import { GroupBadgeComposer } from './room-view/group-badge-composer.ts';
import type { HotelTexts } from './hotel-files/hotel-texts.ts';
import type { HotelSettings } from './hotel-files/hotel-settings.ts';
import { keepLoaded } from './hotel-files/keep-loaded.ts';
import type { FigureDresser } from './furniture-facts/load-figure-dresser.ts';
import { type ArtSources, loadWardrobe, RoomArt } from './room-view/room-art.ts';

interface HotelArtSources {
  readonly loader: BundleLoader;
  readonly session: HotelSession;
  readonly settings: HotelSettings;
  readonly texts: HotelTexts;
  readonly world: Pick<HotelWorld, 'groups'>;
}

export interface HotelArt {
  readonly art: RoomArt;
  readonly artSources: ArtSources;
  readonly locateImage: (path: string) => string;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly loadDresser: () => Promise<FigureDresser>;
}

const createMissingArtNotice = ({ announcements }: HotelSession): (() => void) => {
  let isShown = false;
  return () => {
    if (isShown) return;
    isShown = true;
    announcements.add({
      kind: 'message',
      topic: '',
      title: 'The art could not be loaded',
      text: 'Furniture and avatars are drawn as plain shapes. Open the hotel from the website again to retry.',
      linkUrl: '',
      linkTitle: '',
    });
  };
};

const createDescriberLoader = (
  { assetUrl, furnitureIconUrl, names }: ArtSources,
  { replacer }: HotelTexts,
): HotelArt['loadDescriber'] =>
  keepLoaded(async () => {
    const { loadFurnitureDescriber } = await import('./furniture-facts/furniture-facts.ts');
    const titlesUrl = `${assetUrl}/packed/furniture-titles.txt`;
    const posterTitlesUrl = `${assetUrl}/packed/poster-titles.txt`;
    return loadFurnitureDescriber({ names, titlesUrl, posterTitlesUrl, iconUrl: furnitureIconUrl, replacer });
  });

export const createHotelArt = ({ loader, session, settings, texts, world }: HotelArtSources): HotelArt => {
  const { assetUrl, furnitureIconUrl, imageUrl } = settings;
  const { requestBadgeKit } = session;
  const announceMissingArt = createMissingArtNotice(session);
  void loader.failure.then(announceMissingArt);
  const artSources: ArtSources = {
    assetUrl,
    furnitureIconUrl,
    loader,
    badgeComposer: new GroupBadgeComposer({ assetUrl, loader, groups: world.groups, requestBadgeKit }),
    openHabbicons: keepLoaded(async () => {
      const { HabbiconLoader } = await import('./room-view/habbicon-loader.ts');
      return new HabbiconLoader(loader, `${assetUrl}/packed/habbicons.volt`);
    }),
    locateBadge: (code) => `${imageUrl}/album1584/${encodeURIComponent(code)}.gif`,
    names: loadFurnitureNames(`${assetUrl}/packed/furniture-names.txt`, announceMissingArt),
    wardrobe: loadWardrobe(`${assetUrl}/packed/wardrobe.json`, announceMissingArt),
  };
  return {
    art: new RoomArt(artSources),
    artSources,
    locateImage: (path) => `${imageUrl}/${path.replace(/^\//, '')}`,
    loadDescriber: createDescriberLoader(artSources, texts),
    loadDresser: keepLoaded(async () => {
      const { loadFigureDresser } = await import('./furniture-facts/furniture-facts.ts');
      return loadFigureDresser(artSources);
    }),
  };
};
