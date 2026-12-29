import type { Element as SolidElement } from 'solid-js';
import styles from './selection-card.module.css';

interface SelectionCardProps {
  readonly label: string;
  readonly title: SolidElement;
  readonly children: SolidElement;
  readonly commands?: SolidElement;
  readonly onClose: () => void;
}

export const SelectionCard = (props: SelectionCardProps) => (
  <aside class={styles['stand']} aria-label={props.label}>
    <div class={styles['card']}>
      <header class={styles['header']}>
        <strong class={styles['title']}>{props.title}</strong>
        <button class={styles['close']} type="button" aria-label="Close" onClick={() => props.onClose()}>
          ×
        </button>
      </header>
      {props.children}
    </div>
    <div class={styles['commands']}>{props.commands}</div>
  </aside>
);
