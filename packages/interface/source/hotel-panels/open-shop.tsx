import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';

const CataloguePanel = lazy(() => import('../catalogue-panel/catalogue-panel.tsx'), { export: 'CataloguePanel' });
const GiftOrderPanel = lazy(() => import('../gift-order-panel/gift-order-panel.tsx'), { export: 'GiftOrderPanel' });

interface OpenShopProps {
  readonly controls: CatalogueControls;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export const OpenShop = (props: OpenShopProps) => {
  const giftOrder = followSource(props.controls.catalogue, (catalogue) => catalogue.giftOrder);
  return (
    <>
      <LoadedPanel>
        <Show when={props.isOpen}>
          <CataloguePanel controls={props.controls} onClose={props.onClose} />
        </Show>
      </LoadedPanel>
      <LoadedPanel>
        <Show when={giftOrder()} keyed>
          {(order) => <GiftOrderPanel order={order} controls={props.controls} />}
        </Show>
      </LoadedPanel>
    </>
  );
};
