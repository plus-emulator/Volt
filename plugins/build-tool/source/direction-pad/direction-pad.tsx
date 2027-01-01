import { LookButton, type PluginApi } from '@volt/plugin-api';
import { For } from 'solid-js';
import { Arrow } from '../arrow/arrow.tsx';
import type { Direction } from '../generated/messages.ts';
import styles from './direction-pad.module.css';

interface DirectionPadProps {
  readonly title: string;
  readonly isDisabled: boolean;
  readonly text: PluginApi['text'];
  readonly onChoose: (direction: Direction) => void;
}

const DIRECTIONS: readonly (readonly [Direction, number])[] = [
  ['West', -45],
  ['North', 45],
  ['South', -135],
  ['East', 135],
];

export const DirectionPad = (props: DirectionPadProps) => (
  <fieldset class={styles['pad']}>
    <legend class={styles['title']}>{props.title}</legend>
    <For each={DIRECTIONS}>
      {([direction, degrees]) => (
        <LookButton
          look="thick"
          isMainAction
          label={props.text(`direction.${direction}`)}
          isDisabled={props.isDisabled}
          onPress={() => props.onChoose(direction)}
        >
          <Arrow degrees={degrees} />
        </LookButton>
      )}
    </For>
  </fieldset>
);
