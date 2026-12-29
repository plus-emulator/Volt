import type { FurniturePermissions } from '@volt/world';
import { Show } from 'solid-js';
import type { SelectedFurniture } from '../building-controls.ts';
import { describePlantRarity } from '../describe-plant-rarity.ts';
import styles from './furniture-card.module.css';

interface FurnitureFactsProps {
  readonly furniture: SelectedFurniture;
  readonly permissions: FurniturePermissions;
}

export const FurnitureFacts = (props: FurnitureFactsProps) => (
  <>
    <Show when={props.furniture.limitedEdition}>
      {(edition) => (
        <p class={styles['fact']}>
          Limited edition: {edition().serialNumber} of {edition().seriesSize}
        </p>
      )}
    </Show>
    <Show when={props.furniture.damage}>
      {(damage) => (
        <p class={styles['fact']}>
          Hits: {damage().hits} of {damage().hitsNeeded}
        </p>
      )}
    </Show>
    <Show when={props.furniture.seedRarity !== undefined}>
      <p class={styles['fact']}>Rarity: {describePlantRarity(props.furniture.seedRarity ?? 0)}</p>
    </Show>
    <Show when={props.permissions.canSeeId}>
      <p class={styles['fact']}>Id: {props.furniture.id}</p>
    </Show>
  </>
);
