import type { Element as SolidElement } from 'solid-js';
import styles from './news-box.module.css';

export const NewsBox = (props: { readonly children: SolidElement }) => (
  <section class={styles['place']}>
    <div class={styles['box']}>{props.children}</div>
  </section>
);
