import { Show } from 'solid-js';
import styles from './trax-field.module.css';

export const PackPicture = (props: { readonly iconUrl: string }) => (
  <span class={styles['picture']}>
    <Show when={props.iconUrl}>{(iconUrl) => <img src={iconUrl()} alt="" loading="lazy" decoding="async" />}</Show>
  </span>
);
