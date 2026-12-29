import { For } from 'solid-js';
import { FOUNDING_STEPS } from './founding-steps.ts';
import styles from './step-list.module.css';

export const StepList = (props: { readonly chosenIndex: number }) => (
  <ol class={styles['steps']}>
    <For each={FOUNDING_STEPS}>
      {({ label }, index) => (
        <li class={styles['step']} aria-current={index() === props.chosenIndex ? 'step' : undefined}>
          {label}
        </li>
      )}
    </For>
  </ol>
);
