import { For } from 'solid-js';
import type { GroupWord } from '../group-words/group-words.ts';
import styles from './step-list.module.css';

interface StepListProps {
  readonly chosenIndex: number;
  readonly word: GroupWord;
  readonly locateImage: (path: string) => string;
}

const STEP_PICTURES = [1, 2, 2, 4];
const STEP_LABELS = ['Step 1', 'Step 2', 'Step 3', 'Buy Group'];

export const StepList = (props: StepListProps) => (
  <ol class={styles['steps']} data-last={props.chosenIndex === STEP_LABELS.length - 1 ? '' : undefined}>
    <For each={STEP_LABELS}>
      {(label, index) => (
        <li class={styles['step']} aria-current={index() === props.chosenIndex ? 'step' : undefined}>
          <img
            src={props.locateImage(
              `guilds/gcreate_${STEP_PICTURES[index()]}_${index() === props.chosenIndex ? 1 : 0}.png`,
            )}
            alt=""
          />
          <span class={styles['label']}>{props.word(`group.create.steplabel.${index() + 1}`, label)}</span>
        </li>
      )}
    </For>
    <img class={styles['credit']} src={props.locateImage('guilds/gcreate_icon_credit.png')} alt="" />
  </ol>
);
