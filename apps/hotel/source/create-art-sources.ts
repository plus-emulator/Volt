import type { BundleLoader } from '@volt/assets';
import type { HotelSession } from '@volt/session';
import type { Groups } from '@volt/world';
import type { FurnitureNames } from './furniture-names.ts';
import { GroupBadgeComposer } from './group-badge-composer.ts';
import type { HotelSettings } from './hotel-settings.ts';
import { keepLoaded } from './keep-loaded.ts';
import { type ArtSources, loadWardrobe } from './room-art.ts';

interface ArtOptions {
  readonly settings: HotelSettings;
  readonly groups: Groups;
  readonly loader: BundleLoader;
  readonly names: Promise<FurnitureNames>;
  readonly session: HotelSession;
}

export const createArtSources = ({ groups, loader, names, session, settings }: ArtOptions): ArtSources => {
  const { assetUrl, furnitureIconUrl, imageUrl } = settings;
  const { requestBadgeKit } = session;
  return {
    assetUrl,
    furnitureIconUrl,
    loader,
    badgeComposer: new GroupBadgeComposer({ assetUrl, loader, groups, requestBadgeKit }),
    openHabbicons: keepLoaded(async () => {
      const { HabbiconLoader } = await import('./habbicon-loader.ts');
      return new HabbiconLoader(loader, `${assetUrl}/packed/habbicons.volt`);
    }),
    locateBadge: (code) => `${imageUrl}/album1584/${encodeURIComponent(code)}.gif`,
    names,
    wardrobe: loadWardrobe(`${assetUrl}/packed/wardrobe.json`),
  };
};
