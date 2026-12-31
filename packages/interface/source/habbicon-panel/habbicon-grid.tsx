import { type Habbicon, isOwnedHabbicon } from '@volt/world';
import { For, Repeat, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import styles from './habbicon-grid.module.css';

export interface HabbiconChoice {
  readonly findTitle: (habbiconId: number) => string;
  readonly isChosen: (habbiconId: number) => boolean;
  readonly choose: (habbiconId: number, tile: HTMLElement) => void;
}

interface HabbiconGridProps {
  readonly habbicons: readonly Habbicon[];
  readonly choice: HabbiconChoice;
  readonly leastPlaces?: number;
}

const SIGNS: Readonly<Partial<Record<Habbicon['state'], string>>> = {
  favourite: 'habbicon-picker',
  claimable: 'habbicon-claimable',
};

export const HabbiconGrid = (props: HabbiconGridProps) => (
  <div class={styles['grid']}>
    <For each={props.habbicons} keyed={({ id }) => id}>
      {(habbicon) => (
        <button
          class={styles['tile']}
          type="button"
          aria-label={props.choice.findTitle(habbicon().id)}
          aria-pressed={props.choice.isChosen(habbicon().id) ? 'true' : 'false'}
          data-state={habbicon().state}
          data-owned={isOwnedHabbicon(habbicon()) ? '' : undefined}
          onClick={({ currentTarget }) => props.choice.choose(habbicon().id, currentTarget)}
        >
          <HabbiconImage habbiconId={habbicon().id} isPlain />
          <Show when={SIGNS[habbicon().state]}>{(sign) => <ArtIcon name={sign()} title="" />}</Show>
        </button>
      )}
    </For>
    <Repeat count={Math.max(0, (props.leastPlaces ?? 0) - props.habbicons.length)}>
      {() => <span class={styles['place']} />}
    </Repeat>
  </div>
);
