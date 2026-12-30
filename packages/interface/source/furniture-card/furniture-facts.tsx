import { Show } from 'solid-js';
import type { SelectedFurniture } from '../building-controls.ts';
import { nameRarity } from '../name-rarity.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './furniture-card.module.css';

interface FurnitureFactsProps {
  readonly furniture: SelectedFurniture;
}

export const FurnitureFacts = (props: FurnitureFactsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <Show when={props.furniture.damage}>
        {(damage) => (
          <p class={styles['fact']}>
            {readText('infostand.crackable_furni.hits_remaining', {
              hits: damage().hits,
              target: damage().hitsNeeded,
            })}
          </p>
        )}
      </Show>
      <Show when={props.furniture.seedRarity !== undefined && { rarity: props.furniture.seedRarity }}>
        {(seed) => (
          <p class={styles['fact']}>
            {readText('infostand.pet.text.raritylevel', { level: nameRarity(readText, seed().rarity) })}
          </p>
        )}
      </Show>
    </>
  );
};
