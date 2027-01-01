import { Errored, For, Loading } from 'solid-js';
import styles from './furniture-picker.module.css';
import type { PickerOffers } from './picker-offers.ts';

interface PageSelectProps {
  readonly label: string;
  readonly picker: PickerOffers;
}

export const PageSelect = (props: PageSelectProps) => (
  <div class={styles['select']}>
    <select
      class={styles['field']}
      aria-label={props.label}
      disabled={props.picker.isSearching()}
      onChange={({ currentTarget }) => props.picker.setPageId(Number(currentTarget.value))}
    >
      <Errored fallback={null}>
        <Loading>
          <For each={props.picker.pages()}>{({ id, title }) => <option value={id}>{title}</option>}</For>
        </Loading>
      </Errored>
    </select>
  </div>
);
