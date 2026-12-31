import { type CatalogueOffer, findSingleProduct } from '@volt/world';
import { type Element as SolidElement, Show, useContext } from 'solid-js';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { type BotView, PainterProvider } from '../painters.ts';

interface BotPictureProps {
  readonly offer: CatalogueOffer;
  readonly view: BotView;
  readonly fallback?: SolidElement;
}

const findBot = (offer: CatalogueOffer): string | undefined => {
  const product = findSingleProduct(offer);
  return product?.kind === 'bot' ? product.variant : undefined;
};

export const BotPicture = (props: BotPictureProps) => {
  const { loadBotImage } = useContext(PainterProvider);
  return (
    <Show when={findBot(props.offer)} fallback={props.fallback}>
      {(figure) => <LoadedImage source={figure()} load={(shown) => loadBotImage(shown, props.view)} />}
    </Show>
  );
};
