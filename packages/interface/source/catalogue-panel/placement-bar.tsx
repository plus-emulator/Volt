import { canManageRoom, type CatalogueOffer, type Room } from '@volt/world';
import { Show } from 'solid-js';
import type { WarehouseControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './placement-bar.module.css';

interface PlacementBarProps {
  readonly offer: CatalogueOffer | undefined;
  readonly controls: WarehouseControls;
}

const explainRefusal = (room: Room): string => {
  if (room.visit.phase !== 'inside') return 'You need to be in a room to place furniture.';
  return canManageRoom(room) ? '' : 'Only the owner and group administrators can place this furniture here.';
};

export const PlacementBar = (props: PlacementBarProps) => {
  const { isChoosing, room, take, warehouse } = props.controls;
  const usage = followSource(warehouse, ({ limit, placedCount }) => ({ limit, placedCount }));
  const refusal = followSource(room, explainRefusal);
  const shownRefusal = () => (isChoosing() ? '' : refusal());
  const isFull = () => !isChoosing() && usage().placedCount >= usage().limit;
  const takeOffer = (): void => {
    if (props.offer) take(props.offer);
  };
  return (
    <footer class={styles['bar']}>
      <span>
        {usage().placedCount} of {usage().limit} placed
      </span>
      <Show when={shownRefusal()}>
        <output class={styles['refusal']}>{shownRefusal()}</output>
      </Show>
      <PushButton isDisabled={!props.offer || isFull() || shownRefusal() !== ''} onPress={takeOffer}>
        {isChoosing() ? 'Choose' : 'Place'}
      </PushButton>
    </footer>
  );
};
