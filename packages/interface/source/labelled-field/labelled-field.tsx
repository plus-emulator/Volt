import type { Element as SolidElement } from 'solid-js';
import styles from './labelled-field.module.css';

interface LabelledFieldProps {
  readonly title: string;
  readonly isTitleHidden?: boolean | undefined;
  readonly children: SolidElement;
}

export const LabelledField = (props: LabelledFieldProps) => (
  <label class={styles['field']}>
    <span class={styles['title']} data-hidden={props.isTitleHidden ? '' : undefined}>
      {props.title}
    </span>
    {props.children}
  </label>
);
