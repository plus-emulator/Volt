import type { Element as SolidElement } from 'solid-js';
import styles from './toolbar.module.css';

export const Toolbar = (props: { readonly children: SolidElement }) => (
  <nav class={styles['toolbar']} aria-label="Hotel">
    {props.children}
  </nav>
);
