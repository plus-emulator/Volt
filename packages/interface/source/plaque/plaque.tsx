import { type Element as SolidElement, Show } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import styles from './plaque.module.css';

export type PlaqueMetal = 'gold' | 'silver' | 'bronze';

interface PlaqueProps {
  readonly metal: PlaqueMetal;
  readonly title: string;
  readonly imageUrl?: string;
  readonly text: string;
  readonly date: string;
  readonly name: string;
  readonly onClose: () => void;
}

export const Plaque = (props: PlaqueProps): SolidElement => (
  <Panel title={props.title} art={`plaque-${props.metal}`} onClose={props.onClose}>
    <div class={styles['plaque']} data-metal={props.metal}>
      <strong class={styles['title']}>{props.title}</strong>
      <div class={styles['engraving']}>
        <Show when={props.imageUrl}>{(imageUrl) => <img src={imageUrl()} alt="" />}</Show>
        <p class={styles['text']}>{props.text}</p>
      </div>
      <footer class={styles['signature']}>
        <span>{props.date}</span>
        <span>{props.name}</span>
      </footer>
    </div>
  </Panel>
);
