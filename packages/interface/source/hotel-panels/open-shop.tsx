import { Loading, lazy, onSettled } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { SetAside } from '../set-aside/set-aside.tsx';
import { OpenPanel } from './open-panel.tsx';
import type { PanelOpening } from '../panel-names.ts';

const CataloguePanel = lazy(() => import('../catalogue-panel/catalogue-panel.tsx'), { export: 'CataloguePanel' });
const GiftOrderPanel = lazy(() => import('../gift-order-panel/gift-order-panel.tsx'), { export: 'GiftOrderPanel' });

interface OpenShopProps {
  readonly controls: HotelControls;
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

export const OpenShop = (props: OpenShopProps) => (
  <>
    <OpenPanel name="catalogue" opening={props.opening}>
      <SetAside isAside={props.isAside} isUnseen={props.controls.catalogue.placement.placedOfferId() !== undefined}>
        <Loading fallback={<ShopWait onWait={props.onWait} />}>
          <CataloguePanel controls={props.controls} opening={props.opening} onClose={props.onClose} />
        </Loading>
      </SetAside>
    </OpenPanel>
    <LoadedPanel when={props.controls.catalogue.gifts.order()} isKeyed>
      {(order) => <GiftOrderPanel order={order()} controls={props.controls} />}
    </LoadedPanel>
  </>
);
