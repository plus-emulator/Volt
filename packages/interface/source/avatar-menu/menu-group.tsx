import type { Element as SolidElement } from 'solid-js';
import styles from './avatar-menu.module.css';

interface MenuGroupProps {
  readonly look: 'restraints' | 'icons';
  readonly children: SolidElement;
}

export const MenuGroup = (props: MenuGroupProps) => <div class={styles[props.look]}>{props.children}</div>;
