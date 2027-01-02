import type { Element as SolidElement } from 'solid-js';
import styles from './push-button.module.css';

interface WebLinkProps {
  readonly address: string;
  readonly children: SolidElement;
}

export const WebLink = (props: WebLinkProps) => (
  <a class={styles['button']} data-part="button" href={props.address} target="_blank" rel="noreferrer">
    {props.children}
  </a>
);
