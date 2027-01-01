import type { PluginApi } from '@volt/plugin-api';
import { Show } from 'solid-js';
import { describeWeight } from '../describe-weight.ts';
import type { FishFrame, FishPainter } from '../fish-painter.ts';
import { FishPicture } from '../fish-picture/fish-picture.tsx';
import type { CatchView, FishView } from '../generated/messages.ts';
import { PriceList } from '../price-list/price-list.tsx';
import styles from './catch-card.module.css';

interface CatchCardProps {
  readonly fish: FishView;
  readonly landed: CatchView;
  readonly hotel: PluginApi;
  readonly painter: FishPainter;
}

const CATCH_FRAME: FishFrame = { size: 110, drawnScale: 3, canDouble: true };

export const CatchCard = (props: CatchCardProps) => {
  const { describeCurrency, text } = props.hotel;
  return (
    <output class={styles['catch']} data-rarity={props.fish.rarity}>
      <div class={styles['picture']}>
        <FishPicture look={props.fish} painter={props.painter} frame={CATCH_FRAME} />
      </div>
      <div class={styles['card']}>
        <Show when={props.landed.newSpecies || props.landed.record}>
          <strong class={styles['mark']}>{text(props.landed.newSpecies ? 'new_species' : 'record')}</strong>
        </Show>
        <strong>{props.fish.name}</strong>
        <div class={styles['facts']}>
          <span class={styles['rarity']}>{text(`rarity.${props.fish.rarity}`)}</span>
          {describeWeight(props.landed.grams)}
          <Show when={props.fish.price.amount > 0}>
            <PriceList prices={[props.fish.price]} describeCurrency={describeCurrency} />
          </Show>
        </div>
      </div>
    </output>
  );
};
