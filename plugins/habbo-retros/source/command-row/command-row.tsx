import type { Element as SolidElement } from 'solid-js';
import styles from './command-row.module.css';

interface CommandRowProps {
  readonly children: SolidElement;
}

export const CommandRow = (props: CommandRowProps) => <div class={styles['commands']}>{props.children}</div>;
