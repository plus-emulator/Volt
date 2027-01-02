import type { Element as SolidElement } from 'solid-js';
import hiddenStyles from '../hidden-text/hidden-text.module.css';
import styles from './labelled-field.module.css';

interface LabelledFieldProps {
  readonly title: string;
  readonly isTitleHidden?: boolean | undefined;
  readonly children: SolidElement;
}

export const LabelledField = (props: LabelledFieldProps) => (
  <label class={styles['field']}>
    <span class={props.isTitleHidden ? hiddenStyles['text'] : styles['title']}>{props.title}</span>
    {props.children}
  </label>
);
