import type { Element as SolidElement } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './selection-card.module.css';

interface SelectionCardProps {
  readonly label: string;
  readonly summary: SolidElement;
  readonly children: SolidElement;
  readonly onClose: () => void;
}

export const SelectionCard = (props: SelectionCardProps) => (
  <aside class={styles['card']} aria-label={props.label}>
    <div class={styles['summary']}>{props.summary}</div>
    <div class={styles['commands']}>
      {props.children}
      <PushButton onPress={props.onClose}>Close</PushButton>
    </div>
  </aside>
);
