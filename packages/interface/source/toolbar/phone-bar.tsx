import type { Element as SolidElement } from 'solid-js';
import styles from './toolbar.module.css';

export const PhoneBar = (props: { readonly children: SolidElement }) => (
  <nav class={[styles['toolbar'], styles['phone']]} aria-label="Hotel">
    {props.children}
  </nav>
);
