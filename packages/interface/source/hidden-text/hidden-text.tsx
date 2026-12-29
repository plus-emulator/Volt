import type { Element as SolidElement } from 'solid-js';
import styles from './hidden-text.module.css';

export const HiddenText = (props: { readonly children: SolidElement }) => (
  <span class={styles['text']}>{props.children}</span>
);
