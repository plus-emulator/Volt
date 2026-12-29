import type { Element as SolidElement } from 'solid-js';
import styles from './toolbar.module.css';

interface ToolbarProps {
  readonly children: SolidElement;
  readonly end: SolidElement;
}

export const Toolbar = (props: ToolbarProps) => (
  <nav class={styles['toolbar']} aria-label="Hotel">
    {props.children}
    <div class={styles['end']}>{props.end}</div>
  </nav>
);
