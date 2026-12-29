import { lazy, Loading, Show } from 'solid-js';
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
      <Loading>
        <Show when={props.isOpen}>
          <CataloguePanel controls={props.controls} onClose={props.onClose} />
        </Show>
      </Loading>
      <Loading>
        <Show when={giftOrder()} keyed>
          {(order) => <GiftOrderPanel order={order} controls={props.controls} />}
        </Show>
      </Loading>
    </>
  );
};
