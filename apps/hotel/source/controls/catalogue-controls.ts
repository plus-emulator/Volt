import type { CatalogueControls, FurnitureDescriber, GiftControls, OfferDescriber } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Catalogue, Player, Room } from '@volt/world';
import type { HotelTexts } from '../hotel-files/hotel-texts.ts';
import { keepLoaded } from '../hotel-files/keep-loaded.ts';
import type { FigureDresser } from '../furniture-facts/load-figure-dresser.ts';
import type { ArtSources } from '../room-view/room-art.ts';

interface CatalogueSources {
  readonly artSources: ArtSources;
  readonly catalogue: Catalogue;
  readonly gifts: GiftControls;
  readonly player: Player;
  readonly room: Room;
  readonly session: HotelSession;
  readonly texts: HotelTexts;
  readonly locateImage: (path: string) => string;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly loadDresser: () => Promise<FigureDresser>;
  readonly loadOfferTitles: CatalogueControls['loadOfferTitles'];
  readonly placement: CatalogueControls['placement'];
}

const PLAIN_FIGURE = 'hd-180-1.ch-210-66.lg-270-82.sh-290-91';

const createPreviewOpener =
  ({
    artSources,
    loadDresser,
    player,
    room,
  }: Pick<CatalogueSources, 'artSources' | 'loadDresser' | 'player' | 'room'>): CatalogueControls['openPreview'] =>
  async (container, onTurnsChange) => {
    const { openProductPreview } = await import('../previews/product-preview.ts');
    return openProductPreview(container, {
      artSources,
      onTurnsChange,
      findFigure: () => player.details?.figure ?? PLAIN_FIGURE,
      findRoomAppearance: () => (room.visit.phase === 'inside' ? room.appearance : undefined),
      loadDressedFigure: async (typeId) => {
        const dress = await loadDresser();
        return player.details && dress(player.details, typeId);
      },
    });
  };

const loadDescriberOfOffers = async ({
  artSources,
  loadDescriber,
  locateImage,
  texts,
}: CatalogueSources): Promise<OfferDescriber> => {
  const { loadOfferDescriber } = await import('./offer-describer.ts');
  return loadOfferDescriber({
    artSources,
    loadDescriber,
    loadEffectTitles: texts.loadEffectTitles,
    locateImage,
  });
};

export const createCatalogueControls = (sources: CatalogueSources): CatalogueControls => {
  const { artSources, catalogue, session } = sources;
  return {
    title: 'catalog.title',
    catalogue,
    gifts: sources.gifts,
    placement: sources.placement,
    pages: session.panelCommands.catalogue,
    commands: session.panelCommands.catalogue,
    loadOfferDescriber: keepLoaded(() => loadDescriberOfOffers(sources)),
    loadShapeFinder: keepLoaded(async () => {
      const { loadShapeFinder } = await import('../furniture-facts/furniture-facts.ts');
      return loadShapeFinder(`${artSources.assetUrl}/packed/furniture-colors.txt`, await artSources.names);
    }),
    loadOfferTitles: sources.loadOfferTitles,
    openPreview: createPreviewOpener(sources),
  };
};
