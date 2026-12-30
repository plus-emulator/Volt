import type { Element as SolidElement } from 'solid-js';
import styles from './avatar-menu.module.css';

interface MenuGroupProps {
  readonly children: SolidElement;
}

export const MenuCells = (props: MenuGroupProps) => <div class={styles['cells']}>{props.children}</div>;

export const ModerationCommands = (props: MenuGroupProps) => <div class={styles['moderation']}>{props.children}</div>;
