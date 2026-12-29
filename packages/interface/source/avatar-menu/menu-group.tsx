import type { Element as SolidElement } from 'solid-js';
import styles from './avatar-menu.module.css';

export const MenuGroup = (props: { readonly children: SolidElement }) => (
  <div class={styles['icons']}>{props.children}</div>
);
