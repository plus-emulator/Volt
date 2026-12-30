import { For } from 'solid-js';
import type { TextReader } from '../window-texts.tsx';
import styles from './step-list.module.css';

interface StepListProps {
  readonly chosenIndex: number;
  readonly word: TextReader;
  readonly locateImage: (path: string) => string;
}

const STEP_PICTURES = [1, 2, 2, 4];

export const StepList = (props: StepListProps) => (
  <ol class={styles['steps']} data-last={props.chosenIndex === STEP_PICTURES.length - 1 ? '' : undefined}>
    <For each={STEP_PICTURES}>
      {(picture, index) => (
        <li class={styles['step']} aria-current={index() === props.chosenIndex ? 'step' : undefined}>
          <img
            src={props.locateImage(`guilds/gcreate_${picture}_${index() === props.chosenIndex ? 1 : 0}.png`)}
            alt=""
          />
          <span class={styles['label']}>{props.word(`group.create.steplabel.${index() + 1}`)}</span>
        </li>
      )}
    </For>
    <img class={styles['credit']} src={props.locateImage('guilds/gcreate_icon_credit.png')} alt="" />
  </ol>
);
