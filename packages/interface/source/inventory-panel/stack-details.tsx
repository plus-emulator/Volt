import type { Element as SolidElement } from 'solid-js';
import styles from './stack-details.module.css';

interface StackDetailsProps {
  readonly title: string;
  readonly children: SolidElement;
}

export const StackDetails = (props: StackDetailsProps) => (
  <footer class={styles['details']}>
    <strong class={styles['title']}>{props.title}</strong>
    {props.children}
  </footer>
);
