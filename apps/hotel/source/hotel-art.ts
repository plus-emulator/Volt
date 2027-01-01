import type { BundleLoader } from '@volt/assets';
import type { FurnitureDescriber } from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import { loadFurnitureNames } from './furniture-names.ts';
import { GroupBadgeComposer } from './group-badge-composer.ts';
import type { HotelSettings } from './hotel-settings.ts';
import { keepLoaded } from './keep-loaded.ts';
import type { FigureDresser } from './load-figure-dresser.ts';
import { type ArtSources, loadWardrobe, RoomArt } from './room-art.ts';

interface HotelArtSources {
  readonly loader: BundleLoader;
  readonly session: HotelSession;
  readonly settings: HotelSettings;
  readonly world: Pick<HotelWorld, 'announcements' | 'groups'>;
}

export interface HotelArt {
  readonly art: RoomArt;
  readonly artSources: ArtSources;
  readonly locateImage: (path: string) => string;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly loadDresser: () => Promise<FigureDresser>;
}

const createMissingArtNotice = ({ announcements }: HotelArtSources['world']): (() => void) => {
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

const createDescriberLoader = ({ assetUrl, furnitureIconUrl, names }: ArtSources): HotelArt['loadDescriber'] =>
  keepLoaded(async () => {
    const { loadFurnitureDescriber } = await import('./furniture-facts.ts');
    const titlesUrl = `${assetUrl}/packed/furniture-titles.txt`;
    const posterTitlesUrl = `${assetUrl}/packed/poster-titles.txt`;
    return loadFurnitureDescriber({ names, titlesUrl, posterTitlesUrl, iconUrl: furnitureIconUrl });
  });

export const createHotelArt = ({ loader, session, settings, world }: HotelArtSources): HotelArt => {
  const { assetUrl, furnitureIconUrl, imageUrl } = settings;
  const { requestBadgeKit } = session;
  const announceMissingArt = createMissingArtNotice(world);
  void loader.failure.then(announceMissingArt);
  const artSources: ArtSources = {
    assetUrl,
    furnitureIconUrl,
    loader,
    badgeComposer: new GroupBadgeComposer({ assetUrl, loader, groups: world.groups, requestBadgeKit }),
    openHabbicons: keepLoaded(async () => {
      const { HabbiconLoader } = await import('./habbicon-loader.ts');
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
    loadDescriber: createDescriberLoader(artSources),
    loadDresser: keepLoaded(async () => {
      const { loadFigureDresser } = await import('./furniture-facts.ts');
      return loadFigureDresser(artSources);
    }),
  };
};
