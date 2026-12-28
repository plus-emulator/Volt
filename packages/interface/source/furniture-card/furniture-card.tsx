import type { FloorFurniture } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './furniture-card.module.css';

interface FurnitureCardProps {
  readonly furniture: FloorFurniture;
  readonly building: BuildingControls;
  readonly canBuild: boolean;
}

export const FurnitureCard = (props: FurnitureCardProps) => {
  const describer = createMemo(() => props.building.loadDescriber());
  return (
    <aside class={styles['card']} aria-label="Selected furniture">
      <strong class={styles['title']}>
        <Loading fallback="…">{describer()({ kind: 'floor', typeId: props.furniture.typeId }).title}</Loading>
      </strong>
      <div class={styles['commands']}>
        <Show when={props.canBuild}>
          <PushButton onPress={() => props.building.carryFromRoom(props.furniture)}>Move</PushButton>
          <PushButton onPress={() => props.building.turn(props.furniture)}>Rotate</PushButton>
          <PushButton onPress={() => props.building.pickUp(props.furniture)}>Pick up</PushButton>
        </Show>
        <PushButton onPress={() => props.building.use(props.furniture)}>Use</PushButton>
        <PushButton onPress={() => props.building.deselect()}>Close</PushButton>
      </div>
    </aside>
  );
};
