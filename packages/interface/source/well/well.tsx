import type { Element as SolidElement } from 'solid-js';
import styles from './well.module.css';

interface WellProps {
  readonly children: SolidElement;
}

export const Well = (props: WellProps) => <div class={styles['well']}>{props.children}</div>;
