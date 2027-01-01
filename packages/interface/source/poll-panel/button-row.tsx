import type { Element as SolidElement } from 'solid-js';
import styles from './button-row.module.css';

export const ButtonRow = (props: { readonly children: SolidElement }) => (
  <div class={styles['row']}>{props.children}</div>
);
