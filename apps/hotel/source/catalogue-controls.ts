import type {
  BadgeControls,
  CatalogueControls,
  FurnitureDescriber,
  GroupControls,
  OfferDescriber,
  PetNames,
  RoomView,
} from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Catalogue, Player, Purse } from '@volt/world';
import { createPaletteLoader } from './contents-controls.ts';
import { loadOfferDescriber } from './offer-describer.ts';
import { openProductPreview } from './product-preview.ts';
import type { ArtSources } from './room-art.ts';

interface CatalogueSources {
  readonly badges: BadgeControls;
  readonly catalogue: Catalogue;
  readonly groups: GroupControls;
  readonly purse: Purse;
  readonly player: Player;
  readonly session: HotelSession;
  readonly artSources: ArtSources;
  readonly imageUrl: string;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly loadPetNames: () => Promise<PetNames>;
  readonly view: RoomView;
}

const PLAIN_FIGURE = 'hd-180-1.ch-210-66.lg-270-82.sh-290-91';

export const createCatalogueControls = (sources: CatalogueSources): CatalogueControls => {
  const { artSources, catalogue, imageUrl, loadDescriber, player, purse, session } = sources;
  const locateImage = (path: string): string => `${imageUrl}/${path.replace(/^\//, '')}`;
  let describer: Promise<OfferDescriber> | undefined;
  return {
    title: 'Shop',
    catalogue,
    groups: sources.groups,
    purse,
    locateImage,
    requestCatalogue: () => session.catalogue.request(),
    openPage: (pageId) => session.catalogue.openPage(pageId),
    buy: (purchase) => {
      if (catalogue.recipientName) session.catalogue.give(purchase, catalogue.recipientName);
      else session.catalogue.buy(purchase);
    },
    badges: sources.badges,
    loadRecolorPalette: createPaletteLoader(artSources.names),
    requestBreeds: (productCode) => session.catalogue.requestBreeds(productCode),
    checkPetName: (name) => session.catalogue.checkPetName(name),
    loadPetNames: sources.loadPetNames,
    loadFigureImage: sources.view.loadFigureImage,
    redeemVoucher: (code) => session.catalogue.redeemVoucher(code),
    loadOfferDescriber: () => {
      describer ??= loadOfferDescriber({
        packedUrl: `${artSources.assetUrl}/packed`,
        names: artSources.names,
        loadDescriber,
        locateImage,
      });
      return describer;
    },
    openPreview: (container) =>
      openProductPreview(container, { artSources, findFigure: () => player.details?.figure ?? PLAIN_FIGURE }),
  };
};
