import { Loading, lazy, onSettled } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { SetAside } from '../set-aside/set-aside.tsx';
import { OpenPanel } from './open-panel.tsx';
import type { PanelOpening } from './panel-names.ts';

const CataloguePanel = lazy(() => import('../catalogue-panel/catalogue-panel.tsx'), { export: 'CataloguePanel' });
const GiftOrderPanel = lazy(() => import('../gift-order-panel/gift-order-panel.tsx'), { export: 'GiftOrderPanel' });

interface OpenShopProps {
  readonly controls: CatalogueControls;
  readonly opening: PanelOpening | undefined;
  readonly isAside: boolean;
  readonly onClose: () => void;
  readonly onWait: (isWaiting: boolean) => void;
}

const ShopWait = (props: Pick<OpenShopProps, 'onWait'>) => {
  onSettled(() => {
    props.onWait(true);
    return () => props.onWait(false);
  });
  return undefined;
};

export const OpenShop = (props: OpenShopProps) => {
  const giftOrder = followSource(props.controls.catalogue, (catalogue) => catalogue.giftOrder);
  return (
    <>
      <OpenPanel opening={props.opening}>
        <SetAside isAside={props.isAside} isUnseen={props.controls.placement.placedOfferId() !== undefined}>
          <Loading fallback={<ShopWait onWait={props.onWait} />}>
            <CataloguePanel controls={props.controls} opening={props.opening} onClose={props.onClose} />
          </Loading>
        </SetAside>
      </OpenPanel>
      <LoadedPanel when={giftOrder()} isKeyed>
        {(order) => <GiftOrderPanel order={order()} controls={props.controls} />}
      </LoadedPanel>
    </>
  );
};
