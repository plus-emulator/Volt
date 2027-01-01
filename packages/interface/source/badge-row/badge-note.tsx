import type { Element as SolidElement } from 'solid-js';
import styles from './badge-row.module.css';

export const BadgeNote = (props: { readonly children: SolidElement }) => (
  <span class={styles['note']} role="tooltip">
    {props.children}
  </span>
);
