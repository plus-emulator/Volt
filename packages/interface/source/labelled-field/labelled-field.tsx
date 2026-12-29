import type { Element as SolidElement } from 'solid-js';
import styles from './labelled-field.module.css';

interface LabelledFieldProps {
  readonly title: string;
  readonly children: SolidElement;
}

export const LabelledField = (props: LabelledFieldProps) => (
  <label class={styles['field']}>
    <span class={styles['title']}>{props.title}</span>
    {props.children}
  </label>
);
