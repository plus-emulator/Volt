import type { PastSpeech } from '@volt/world';
import { Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './report-panel.module.css';

interface EvidenceFieldProps {
  readonly evidence: readonly PastSpeech[];
  readonly chosenIds: ReadonlySet<number>;
  readonly onChange: (chosenIds: ReadonlySet<number>) => void;
}

const ROW_HEIGHT = 44;

export const EvidenceField = (props: EvidenceFieldProps) => (
  <Show when={props.evidence.length > 0}>
    <p>Choose the lines that the hotel staff must see.</p>
    <fieldset class={styles['evidence']} aria-label="Lines that staff must see">
      <VirtualGrid entries={props.evidence.toReversed()} cellHeight={ROW_HEIGHT}>
        {(line) => (
          <CheckField
            title={line().text}
            isChecked={props.chosenIds.has(line().id)}
            onChange={() => props.onChange(props.chosenIds.symmetricDifference(new Set([line().id])))}
          />
        )}
      </VirtualGrid>
    </fieldset>
  </Show>
);
