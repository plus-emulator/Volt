import { findFurnitureSource } from '@volt/world';
import { Match, Switch } from 'solid-js';
import type { SelectedFurniture } from '../building-controls.ts';
import styles from './furniture-card.module.css';

interface FurnitureOriginProps {
  readonly furniture: SelectedFurniture;
  readonly onOpenProfile: (playerId: number) => void;
  readonly onOpenWarehouse: () => void;
}

export const FurnitureOrigin = (props: FurnitureOriginProps) => {
  const source = () => findFurnitureSource(props.furniture.id);
  return (
    <Switch>
      <Match when={source() === 'warehouse'}>
        <button class={styles['owner']} type="button" onClick={() => props.onOpenWarehouse()}>
          From the warehouse
        </button>
      </Match>
      <Match when={source() === 'wired'}>
        <p class={styles['fact']}>Temporary furniture</p>
      </Match>
      <Match when={props.furniture.ownerName}>
        {(ownerName) => (
          <button class={styles['owner']} type="button" onClick={() => props.onOpenProfile(props.furniture.ownerId)}>
            Owner: {ownerName()}
          </button>
        )}
      </Match>
    </Switch>
  );
};
