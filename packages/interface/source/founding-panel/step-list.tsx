import { For } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './step-list.module.css';

interface StepListProps {
  readonly chosenIndex: number;
  readonly locateImage: (path: string) => string;
}

const STEPS = [
  { step: 1, picture: 1 },
  { step: 2, picture: 2 },
  { step: 3, picture: 2 },
  { step: 4, picture: 4 },
] as const;

export const StepList = (props: StepListProps) => {
  const readText = useWindowTexts();
  return (
    <ol class={styles['steps']} data-last={props.chosenIndex === STEPS.length - 1 ? '' : undefined}>
      <For each={STEPS}>
        {({ picture, step }, index) => (
          <li class={styles['step']} aria-current={index() === props.chosenIndex ? 'step' : undefined}>
            <img
              src={props.locateImage(`guilds/gcreate_${picture}_${index() === props.chosenIndex ? 1 : 0}.png`)}
              alt=""
            />
            <span class={styles['label']}>{readText(`group.create.steplabel.${step}`)}</span>
          </li>
        )}
      </For>
      <img class={styles['credit']} src={props.locateImage('guilds/gcreate_icon_credit.png')} alt="" />
    </ol>
  );
};
