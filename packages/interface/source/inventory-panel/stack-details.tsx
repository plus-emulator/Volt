import type { Element as SolidElement } from 'solid-js';
import styles from './stack-details.module.css';

interface StackDetailsProps {
  readonly title: string;
  readonly text: SolidElement;
  readonly picture?: SolidElement;
  readonly marks?: SolidElement;
  readonly children: SolidElement;
}

export const StackDetails = (props: StackDetailsProps) => (
  <section class={styles['details']} aria-label={props.title}>
    <div class={styles['picture']}>{props.picture}</div>
    <div class={styles['marks']}>{props.marks}</div>
    <div class={styles['description']}>
      <strong>{props.title}</strong>
      <span>{props.text}</span>
    </div>
    <div class={styles['buttons']}>{props.children}</div>
  </section>
);
