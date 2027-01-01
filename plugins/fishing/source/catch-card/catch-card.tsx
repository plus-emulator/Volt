import type { PluginApi } from '@volt/plugin-api';
import { For, Show } from 'solid-js';
import { describeWeight } from '../describe-weight.ts';
import type { FishFrame, FishPainter } from '../fish-painter.ts';
import { FishPicture } from '../fish-picture/fish-picture.tsx';
import type { CatchView, FishView } from '../generated/messages.ts';
import gameLook from '../game-look/game-look.module.css';
import { PriceList } from '../price-list/price-list.tsx';
import styles from './catch-card.module.css';

interface CatchCardProps {
  readonly fish: FishView;
  readonly landed: CatchView;
  readonly hotel: PluginApi;
  readonly painter: FishPainter;
}

const CATCH_FRAME: FishFrame = { size: 110, drawnScale: 3, canDouble: true };
const SPARKS = [0, 1, 2, 3, 4, 5];

const findMark = ({ newSpecies, record }: CatchView): 'new_species' | 'record' | undefined => {
  if (newSpecies) return 'new_species';
  return record ? 'record' : undefined;
};

export const CatchCard = (props: CatchCardProps) => {
  const { describeCurrency, text } = props.hotel;
  return (
    <output class={[styles['catch'], gameLook['rarity']]} data-rarity={props.fish.rarity}>
      <div class={styles['picture']}>
        <For each={SPARKS}>{(spark) => <span class={styles['spark']} style={{ '--spark': spark }} />}</For>
        <span class={styles['fish']}>
          <FishPicture look={props.fish} painter={props.painter} frame={CATCH_FRAME} />
        </span>
      </div>
      <div class={[styles['card'], gameLook['bubble']]}>
        <Show when={findMark(props.landed)}>
          {(mark) => (
            <strong class={styles['mark']} data-mark={mark()}>
              {text(mark())}
            </strong>
          )}
        </Show>
        <strong class={[styles['name'], gameLook['title']]}>{props.fish.name}</strong>
        <div class={styles['facts']}>
          <span class={[styles['chip'], gameLook['outlined']]}>{text(`rarity.${props.fish.rarity}`)}</span>
          {describeWeight(props.landed.grams)}
          <Show when={props.fish.price.amount > 0}>
            <PriceList prices={[props.fish.price]} describeCurrency={describeCurrency} />
          </Show>
        </div>
      </div>
    </output>
  );
};
