import type { MarketFurniture } from '@volt/world';
import { Show } from 'solid-js';
import { LimitedMark } from '../limited-mark/limited-mark.tsx';

interface OfferImageProps {
  readonly furniture: MarketFurniture;
  readonly iconUrl: string;
}

export const OfferImage = (props: OfferImageProps) => (
  <>
    <Show when={props.iconUrl}>{(iconUrl) => <img src={iconUrl()} alt="" loading="lazy" />}</Show>
    <Show when={props.furniture.limitedEdition}>
      {(edition) => <LimitedMark isAnimated serialNumber={edition().serialNumber} />}
    </Show>
  </>
);
