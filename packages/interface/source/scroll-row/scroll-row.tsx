import type { Element as SolidElement } from 'solid-js';
import styles from './scroll-row.module.css';

export const ScrollRow = (props: { readonly children: SolidElement }) => (
  <div class={styles['row']}>{props.children}</div>
);
