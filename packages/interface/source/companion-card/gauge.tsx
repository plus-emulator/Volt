import styles from './pet-facts.module.css';

interface GaugeProps {
  readonly title: string;
  readonly amount: number;
  readonly highest: number;
  readonly text?: string;
  readonly look: 'energy' | 'experience' | 'happiness' | 'wellbeing';
}

export const Gauge = (props: GaugeProps) => (
  <div class={styles['gauge']} data-look={props.look}>
    <span>{props.title}</span>
    <span class={styles['bar']} style={{ '--share': Math.min(1, props.amount / Math.max(1, props.highest)) }}>
      {props.text ?? `${props.amount}/${props.highest}`}
    </span>
  </div>
);
