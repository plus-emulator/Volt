import type { BundleLoader } from '@volt/assets';
import type { HotelSession } from '@volt/session';
import type { Groups } from '@volt/world';
import type { FurnitureNames } from './furniture-names.ts';
import { GroupBadgeComposer } from './group-badge-composer.ts';
import { HabbiconLoader } from './habbicon-loader.ts';
import { type ArtSources, loadWardrobe } from './room-art.ts';

interface ArtOptions {
  readonly assetUrl: string;
  readonly furnitureIconUrl: string;
  readonly imageUrl: string;
  readonly groups: Groups;
  readonly loader: BundleLoader;
  readonly names: Promise<FurnitureNames>;
  readonly session: HotelSession;
}

export const createArtSources = ({
  assetUrl,
  furnitureIconUrl,
  groups,
  imageUrl,
  loader,
  names,
  session,
}: ArtOptions): ArtSources => {
  const { requestBadgeKit } = session.community.groups;
  return {
    assetUrl,
    furnitureIconUrl,
    loader,
    badgeComposer: new GroupBadgeComposer({ assetUrl, loader, groups, requestBadgeKit }),
    habbicons: new HabbiconLoader(loader, `${assetUrl}/packed/habbicons.volt`),
    locateBadge: (code) => `${imageUrl}/album1584/${encodeURIComponent(code)}.gif`,
    names,
    wardrobe: loadWardrobe(`${assetUrl}/packed/wardrobe.json`),
  };
};
