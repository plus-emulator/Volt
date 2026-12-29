import { createSignal, type Element as SolidElement } from 'solid-js';
import { holdFocus } from '../panel/hold-focus.ts';
import styles from './selection-card.module.css';

interface SelectionCardProps {
  readonly label: string;
  readonly title: SolidElement;
  readonly children: SolidElement;
  readonly commands?: SolidElement;
  readonly onClose: () => void;
}

export const SelectionCard = (props: SelectionCardProps) => {
  const [stand, setStand] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  holdFocus(stand, () => props.onClose());
  return (
    <aside ref={setStand} class={styles['stand']} tabindex={-1} aria-label={props.label}>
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
};
