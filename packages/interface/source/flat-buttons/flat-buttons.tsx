import type { Element as SolidElement } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import styles from './flat-buttons.module.css';

interface FlatButtonsProps {
  readonly children: SolidElement;
}

export const FlatButtons = (props: FlatButtonsProps) => {
  loadPanelArt('flat-buttons');
  return <div class={styles['flat']}>{props.children}</div>;
};
