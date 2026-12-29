import { findFurnitureSource } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { BuildingControls, SelectedFurniture } from '../building-controls.ts';
import styles from './furniture-card.module.css';

interface FurnitureOriginProps {
  readonly furniture: SelectedFurniture;
  readonly onOpenProfile: (playerId: number) => void;
  readonly building: BuildingControls;
}

export const FurnitureOrigin = (props: FurnitureOriginProps) => {
  const source = () => findFurnitureSource(props.furniture.id);
  return (
    <Switch>
      <Match when={source() === 'warehouse'}>
        <button class={styles['owner']} type="button" onClick={() => props.building.openWarehouse()}>
          From the warehouse
        </button>
      </Match>
      <Match when={source() === 'wired'}>
        <p class={styles['fact']}>Temporary furniture</p>
      </Match>
      <Match when={props.furniture.ownerName}>
        {(ownerName) => (
          <button class={styles['owner']} type="button" onClick={() => props.onOpenProfile(props.furniture.ownerId)}>
            <ArtIcon name="small-profile" title="Owner:" />
            {ownerName()}
          </button>
        )}
      </Match>
    </Switch>
  );
};
