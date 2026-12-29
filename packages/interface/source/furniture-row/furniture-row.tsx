import { type Element as SolidElement, Show } from 'solid-js';
import styles from './furniture-row.module.css';

interface FurnitureRowProps {
  readonly title: string;
  readonly iconUrl: string;
  readonly note: string;
  readonly children?: SolidElement;
}

export const FurnitureRow = (props: FurnitureRowProps) => (
  <div class={styles['row']}>
    <span class={styles['icon']}>
      <Show when={props.iconUrl}>
        {(iconUrl) => <img class={styles['image']} src={iconUrl()} alt="" loading="lazy" />}
      </Show>
    </span>
    <span class={styles['text']}>
      <strong class={styles['title']}>{props.title}</strong>
      <span class={styles['title']}>{props.note}</span>
    </span>
    {props.children}
  </div>
);
