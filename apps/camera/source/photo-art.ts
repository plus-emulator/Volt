import { BundleLoader } from '@volt/assets';
import { loadFurnitureNames } from '@volt/hotel/furniture-names.ts';
import { GroupBadgeComposer } from '@volt/hotel/group-badge-composer.ts';
import { HabbiconLoader } from '@volt/hotel/habbicon-loader.ts';
import { loadWardrobe, RoomArt } from '@volt/hotel/room-art.ts';
import type { Groups } from '@volt/world';

export const ASSET_URL = '/assets';
const ICON_URL = '/icons';
const BADGE_PLACE = '%badgename%';

const reportMissing = (name: string) => () => reportError(new Error(`The photo page has no ${name}`));

export const createPhotoArt = (groups: Groups, badgeAddress: string): RoomArt => {
  const loader = new BundleLoader();
  void loader.failure.then(reportMissing('reader for art'));
  const habbicons = new HabbiconLoader(loader, `${ASSET_URL}/packed/habbicons.volt`);
  return new RoomArt({
    assetUrl: ASSET_URL,
    furnitureIconUrl: ICON_URL,
    loader,
    badgeComposer: new GroupBadgeComposer({
      assetUrl: ASSET_URL,
      loader,
      groups,
      requestBadgeKit: () => {
        if (groups.badgeKit) groups.receiveBadgeKit(groups.badgeKit);
      },
    }),
    openHabbicons: () => Promise.resolve(habbicons),
    locateBadge: (code) => badgeAddress.replace(BADGE_PLACE, encodeURIComponent(code)),
    names: loadFurnitureNames(`${ASSET_URL}/packed/furniture-names.txt`, reportMissing('furniture names')),
    wardrobe: loadWardrobe(`${ASSET_URL}/packed/wardrobe.json`, reportMissing('wardrobe')),
  });
};
