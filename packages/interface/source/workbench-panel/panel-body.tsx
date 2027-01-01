import type { Element as SolidElement } from 'solid-js';
import styles from './panel-body.module.css';

export const PanelBody = (props: { readonly children: SolidElement }) => (
  <div class={styles['body']}>{props.children}</div>
);
