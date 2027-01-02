import type { FurnitureSource } from '@volt/world';
import { createSignal, type Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { holdFocus } from '../panel/hold-focus.ts';
import cornerStyles from '../pixel-corners/pixel-corners.module.css';
import styles from './selection-card.module.css';
import '../window-foundation.css';

interface SelectionCardProps {
  readonly label: string;
  readonly title: SolidElement;
  readonly source?: FurnitureSource;
  readonly children: SolidElement;
  readonly commands?: SolidElement;
  readonly isCentred?: boolean;
  readonly onClose: () => void;
}

export const SelectionCard = (props: SelectionCardProps) => {
  const [stand, setStand] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  holdFocus(stand, () => props.onClose());
  return (
    <aside ref={setStand} class={styles['stand']} tabindex={-1} aria-label={props.label}>
      <div
        class={[styles['card'], cornerStyles['cut']]}
        data-part="selection-card"
        data-source={props.source}
        data-centred={props.isCentred ? '' : undefined}
        data-keep-clear
      >
        <header class={styles['header']}>
          <strong class={styles['title']}>{props.title}</strong>
          <button
            class={styles['close']}
            data-part="close"
            type="button"
            aria-label="Close"
            onClick={() => props.onClose()}
          >
            <ArtIcon name="card-close" title="×" />
          </button>
        </header>
        {props.children}
      </div>
      <div class={styles['commands']} data-keep-clear>
        {props.commands}
      </div>
    </aside>
  );
};
