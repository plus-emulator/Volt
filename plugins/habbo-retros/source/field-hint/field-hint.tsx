import type { Element as SolidElement } from 'solid-js';
import styles from './field-hint.module.css';

interface FieldHintProps {
  readonly children: SolidElement;
}

export const FieldHint = (props: FieldHintProps) => <small class={styles['hint']}>{props.children}</small>;
