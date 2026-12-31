import { Panel } from '../panel/panel.tsx';
import styles from './plaque.module.css';

export type PlaqueMetal = 'gold' | 'silver' | 'bronze';

interface PlaqueProps {
  readonly metal: PlaqueMetal;
  readonly title: string;
  readonly text: string;
  readonly date: string;
  readonly name: string;
  readonly onClose: () => void;
}

export const Plaque = (props: PlaqueProps) => (
  <Panel title={props.title} art={`plaque-${props.metal}`} onClose={props.onClose}>
    <div class={styles['plaque']} data-metal={props.metal}>
      <strong class={styles['title']}>{props.title}</strong>
      <p class={styles['text']}>{props.text}</p>
      <footer class={styles['signature']}>
        <span>{props.date}</span>
        <span>{props.name}</span>
      </footer>
    </div>
  </Panel>
);
