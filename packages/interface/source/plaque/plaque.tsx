import { type Element as SolidElement, Show } from 'solid-js';
import styles from './plaque.module.css';

interface PlaqueProps {
  readonly title: SolidElement;
  readonly imageUrl?: string;
  readonly text: string;
  readonly date: string;
  readonly name: string;
}

export const Plaque = (props: PlaqueProps) => (
  <div class={styles['plaque']}>
    <Show when={props.imageUrl}>{(imageUrl) => <img class={styles['image']} src={imageUrl()} alt="" />}</Show>
    <strong>{props.title}</strong>
    <p class={styles['text']}>{props.text}</p>
    <footer class={styles['signature']}>
      <span>{props.date}</span>
      <b>{props.name}</b>
    </footer>
  </div>
);
