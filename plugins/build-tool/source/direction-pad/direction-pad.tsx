import { type PluginApi, PushButton } from '@volt/plugin-api';
import { For } from 'solid-js';
import type { Direction } from '../generated/messages.ts';
import styles from './direction-pad.module.css';

interface DirectionPadProps {
  readonly title: string;
  readonly isDisabled: boolean;
  readonly text: PluginApi['text'];
  readonly onChoose: (direction: Direction) => void;
}

const ARROWS: readonly (readonly [Direction, string])[] = [
  ['West', '↖'],
  ['North', '↗'],
  ['South', '↙'],
  ['East', '↘'],
];

export const DirectionPad = (props: DirectionPadProps) => (
  <fieldset class={styles['pad']}>
    <legend class={styles['title']}>{props.title}</legend>
    <For each={ARROWS}>
      {([direction, arrow]) => (
        <PushButton
          label={props.text(`direction.${direction}`)}
          isDisabled={props.isDisabled}
          onPress={() => props.onChoose(direction)}
        >
          {arrow}
        </PushButton>
      )}
    </For>
  </fieldset>
);
