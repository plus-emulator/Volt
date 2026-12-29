import type { Element as SolidElement } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import styles from './owned-browser.module.css';

interface OwnedBrowserProps {
  readonly search: SolidElement;
  readonly children: SolidElement;
  readonly details: SolidElement;
}

export const OwnedBrowser = (props: OwnedBrowserProps) => {
  loadPanelArt('inventory');
  return (
    <div class={styles['frame']}>
      <div class={styles['browser']}>
        <div class={styles['search']}>{props.search}</div>
        <div class={styles['owned']}>{props.children}</div>
        {props.details}
      </div>
    </div>
  );
};
