import type { Rental } from '@volt/world';
import { Show } from 'solid-js';
import type { SelectedFurniture } from '../building-controls.ts';
import { RentalTime } from '../rental/rental-time.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './furniture-card.module.css';

interface FurnitureFactsProps {
  readonly furniture: SelectedFurniture;
  readonly rental: Rental | undefined;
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
      <Show when={props.rental}>
        {(rental) => (
          <p class={styles['fact']}>
            <RentalTime rental={rental()} place="room" />
          </p>
        )}
      </Show>
    </>
  );
};
