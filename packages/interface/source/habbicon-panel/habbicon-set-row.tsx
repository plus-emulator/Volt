import type { HabbiconSet } from '@volt/world';
import { Show } from 'solid-js';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import { SelectableRow } from '../selectable-row/selectable-row.tsx';
import { countCollected } from './count-collected.ts';
import styles from './habbicon-panel.module.css';

interface HabbiconSetRowProps {
  readonly set: HabbiconSet;
  readonly title: string;
  readonly isSelected: boolean;
  readonly onSelect: () => void;
}

export const HabbiconSetRow = (props: HabbiconSetRowProps) => (
  <SelectableRow label={props.title} isSelected={props.isSelected} onSelect={props.onSelect}>
    <span class={styles['set']}>
      <Show when={props.set.habbicons[0]}>{(first) => <HabbiconImage habbiconId={first().id} />}</Show>
      <span>
        <b>{props.title}</b>
        <br />
        {countCollected(props.set)} / {props.set.habbicons.length}
      </span>
    </span>
  </SelectableRow>
);
