import type { CatalogueOffer } from '@volt/world';
import type { WarehouseControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './placement-bar.module.css';

interface PlacementBarProps {
  readonly offer: CatalogueOffer | undefined;
  readonly controls: WarehouseControls;
}

export const PlacementBar = (props: PlacementBarProps) => {
  const { isChoosing, take, warehouse } = props.controls;
  const usage = followSource(warehouse, ({ limit, placedCount }) => ({ limit, placedCount }));
  const isFull = () => !isChoosing() && usage().placedCount >= usage().limit;
  const takeOffer = (): void => {
    if (props.offer) take(props.offer);
  };
  return (
    <footer class={styles['bar']}>
      <span>
        {usage().placedCount} of {usage().limit} placed
      </span>
      <PushButton isDisabled={!props.offer || isFull()} onPress={takeOffer}>
        {isChoosing() ? 'Choose' : 'Place'}
      </PushButton>
    </footer>
  );
};
