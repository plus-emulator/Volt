import type { HotelControls } from '@volt/interface';
import { createCatalogueControls } from './catalogue-controls.ts';
import type { ControlSources } from './hotel-controls.ts';
import { createOfferPlacement } from './offer-placement.ts';
import { createWarehouseControls } from './warehouse-controls.ts';

const createDragonControls = ({ artSources, session, world }: ControlSources): HotelControls['dragonAdoption'] => ({
  adoption: world.dragonAdoption,
  commands: session.panelCommands.dragonAdoption,
  openPreview: async (stage, packages) => {
    const { openDragonPreview } = await import('./dragon-preview.ts');
    return openDragonPreview(stage, packages, artSources);
  },
});

export const createShopControls = (
  sources: ControlSources,
): Pick<
  HotelControls,
  'catalogue' | 'club' | 'dragonAdoption' | 'marketplace' | 'recycler' | 'roomEvents' | 'targetedOffers' | 'warehouse'
> => {
  const { artSources, loadDescriber, session, settings, stage, texts, world } = sources;
  const { names } = artSources;
  const createTitleLoader = (idsFile: string) => async () => {
    const { loadOfferTitles } = await import('./furniture-facts.ts');
    return loadOfferTitles({ names, loadDescriber, idsUrl: `${settings.assetUrl}/packed/${idsFile}` });
  };
  const catalogue = createCatalogueControls({
    ...sources,
    ...world,
    gifts: stage.gifts,
    loadOfferTitles: createTitleLoader('shop-offer-ids.txt'),
    placement: createOfferPlacement({ ...world, names, session, stage }),
  });
  return {
    catalogue,
    club: {
      club: world.club,
      warehouse: world.warehouse,
      openHelp: settings.habboPagesUrl ? () => stage.links.follow('habbopages/habboclub') : undefined,
      commands: session.club,
    },
    dragonAdoption: createDragonControls(sources),
    marketplace: { marketplace: world.marketplace, commands: session.panelCommands.market },
    recycler: {
      recycler: world.recycler,
      settings: settings.recycler,
      commands: session.panelCommands.recycler,
    },
    roomEvents: { roomEvents: world.roomEvents, commands: session.panelCommands.roomEvents },
    targetedOffers: {
      targetedOffers: world.targetedOffers,
      commands: session.targetedOffers,
      loadTexts: texts.loadTargetedOfferTexts,
    },
    warehouse: createWarehouseControls({
      ...world,
      shop: catalogue,
      session,
      stage,
      loadOfferTitles: createTitleLoader('warehouse-offer-ids.txt'),
    }),
  };
};
