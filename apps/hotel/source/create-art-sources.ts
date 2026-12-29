import { BundleLoader } from '@volt/assets';
import type { HotelSession } from '@volt/session';
import type { Groups } from '@volt/world';
import type { FurnitureNames } from './furniture-names.ts';
import { GroupBadgeComposer } from './group-badge-composer.ts';
import { type ArtSources, loadWardrobe } from './room-art.ts';

interface ArtOptions {
  readonly assetUrl: string;
  readonly imageUrl: string;
  readonly groups: Groups;
  readonly names: Promise<FurnitureNames>;
  readonly session: HotelSession;
}

export const createArtSources = ({ assetUrl, groups, imageUrl, names, session }: ArtOptions): ArtSources => {
  const loader = new BundleLoader();
  const { requestBadgeKit } = session.groups;
  return {
    assetUrl,
    loader,
    badgeComposer: new GroupBadgeComposer({ assetUrl, loader, groups, requestBadgeKit }),
    locateBadge: (code) => `${imageUrl}/album1584/${encodeURIComponent(code)}.gif`,
    names,
    wardrobe: loadWardrobe(`${assetUrl}/packed/wardrobe.json`),
  };
};
