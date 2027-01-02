import { For } from 'solid-js';
import { GROUP_FORM_PAGES, type GroupFormPage } from '../group-form/group-form-page.ts';
import { FOUNDING_STEPS } from '../group-form/group-steps.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './step-list.module.css';

interface StepListProps {
  readonly chosenIndex: number;
  readonly locateImage: (path: string) => string;
}

const PICTURES: Readonly<Record<GroupFormPage, number>> = { identity: 1, badge: 2, colors: 2, final: 4 };

export const StepList = (props: StepListProps) => {
  const readText = useWindowTexts();
  return (
    <ol class={styles['steps']} data-last={props.chosenIndex === GROUP_FORM_PAGES.length - 1 ? '' : undefined}>
      <For each={GROUP_FORM_PAGES}>
        {(page, index) => (
          <li class={styles['step']} aria-current={index() === props.chosenIndex ? 'step' : undefined}>
            <img
              src={props.locateImage(`guilds/gcreate_${PICTURES[page]}_${index() === props.chosenIndex ? 1 : 0}.png`)}
              alt=""
            />
            <span class={styles['label']}>{readText(`group.create.steplabel.${FOUNDING_STEPS[page]}`)}</span>
          </li>
        )}
      </For>
      <img class={styles['credit']} src={props.locateImage('guilds/gcreate_icon_credit.png')} alt="" />
    </ol>
  );
};
