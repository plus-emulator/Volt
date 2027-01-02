import type { HotelControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';

export const createNewcomerControls = ({
  artSources,
  loadDescriber,
  session,
  settings,
  stage,
  texts,
  world,
}: ControlSources): HotelControls['newcomer'] => ({
  gifts: world.newcomerGifts,
  tips: stage.tips,
  signpost: stage.signpost,
  commands: session.panelCommands.newcomer,
  loadTexts: texts.loadNewcomerTexts,
  loadGiftTitles: async () => {
    const { loadProductNamer } = await import('../furniture-facts/furniture-facts.ts');
    return loadProductNamer({
      names: artSources.names,
      loadDescriber,
      replacer: texts.replacer,
      productTitlesUrl: `${settings.assetUrl}/packed/product-titles.txt`,
    });
  },
});
