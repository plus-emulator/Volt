import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './gauge.module.css';

interface GaugeProps {
  readonly title: string;
  readonly amount: number;
  readonly highest: number;
  readonly text?: string;
  readonly look: 'energy' | 'experience' | 'happiness' | 'wellbeing';
}

export const Gauge = (props: GaugeProps) => (
  <div class={styles['gauge']} data-look={props.look}>
    <span class={styles['title']}>{props.title}</span>
    <span class={styles['bar']} style={{ '--share': Math.min(1, props.amount / Math.max(1, props.highest)) }}>
      {props.text ?? `${props.amount}/${props.highest}`}
    </span>
    <span class={styles['icon']}>
      <ArtIcon name={`pet-${props.look}`} title="" />
    </span>
  </div>
);
