import type { HabbiconSet } from '@volt/world';
import { For, Show } from 'solid-js';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { FillBar } from './fill-bar.tsx';
import { countCollected } from './measure-collection.ts';
import styles from './set-rail.module.css';

interface SetRailProps {
  readonly sets: readonly HabbiconSet[];
  readonly chosenId: number;
  readonly findTitle: (set: HabbiconSet) => string;
  readonly onChoose: (setId: number) => void;
}

export const SetRail = (props: SetRailProps) => (
  <nav class={[styles['rail'], scrollStyles['thin']]}>
    <For each={props.sets} keyed={({ id }) => id}>
      {(set) => (
        <button
          class={styles['set']}
          type="button"
          aria-pressed={props.chosenId === set().id ? 'true' : 'false'}
          onClick={() => props.onChoose(set().id)}
        >
          <Show when={set().habbicons[0]}>{(first) => <HabbiconImage habbiconId={first().id} isPlain />}</Show>
          <b>{props.findTitle(set())}</b>
          <span>
            <FillBar label={props.findTitle(set())} progress={countCollected(set())} goal={set().habbicons.length} />
          </span>
        </button>
      )}
    </For>
  </nav>
);
