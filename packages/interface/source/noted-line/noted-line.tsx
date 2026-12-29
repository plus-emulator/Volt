import type { Element as SolidElement } from 'solid-js';
import styles from './noted-line.module.css';

interface NotedLineProps {
  readonly note: string;
  readonly title?: string;
  readonly children: SolidElement;
}

export const NotedLine = (props: NotedLineProps) => (
  <span class={styles['line']} title={props.title}>
    <span>{props.children}</span>
    <small>{props.note}</small>
  </span>
);
