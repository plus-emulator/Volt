import type { Element as SolidElement } from 'solid-js';
import styles from './toolbar.module.css';

interface ToolbarProps {
  readonly children: SolidElement;
}

export const Toolbar = (props: ToolbarProps) => (
  <nav class={styles['toolbar']} aria-label="Hotel">
    {props.children}
  </nav>
);
