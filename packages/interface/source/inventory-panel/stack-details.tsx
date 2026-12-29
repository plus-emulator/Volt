import { type Element as SolidElement, Show } from 'solid-js';
import styles from './stack-details.module.css';

interface StackDetailsProps {
  readonly title: string;
  readonly text?: string;
  readonly children: SolidElement;
}

export const StackDetails = (props: StackDetailsProps) => (
  <footer class={styles['details']}>
    <div class={styles['description']}>
      <strong>{props.title}</strong>
      <Show when={props.text}>
        <span>{props.text}</span>
      </Show>
    </div>
    {props.children}
  </footer>
);
