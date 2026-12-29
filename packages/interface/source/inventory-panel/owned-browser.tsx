import type { Element as SolidElement } from 'solid-js';
import styles from './owned-browser.module.css';

interface OwnedBrowserProps {
  readonly children: SolidElement;
  readonly details: SolidElement;
}

export const OwnedBrowser = (props: OwnedBrowserProps) => (
  <div class={styles['frame']}>
    <div class={styles['browser']}>
      <div class={styles['owned']}>{props.children}</div>
      {props.details}
    </div>
  </div>
);
