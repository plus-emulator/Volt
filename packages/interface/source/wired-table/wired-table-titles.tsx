import { For } from 'solid-js';
import type { WiredColumn } from './wired-table-row.tsx';
import styles from './wired-table.module.css';

interface WiredTableTitlesProps {
  readonly columns: readonly Pick<WiredColumn<never>, 'alignment' | 'share' | 'title'>[];
}

export const WiredTableTitles = (props: WiredTableTitlesProps) => (
  <thead class={styles['titles']}>
    <tr class={styles['row']}>
      <For each={props.columns}>
        {({ alignment, share, title }) => (
          <th class={styles['title']} data-alignment={alignment} style={{ '--column-share': share }}>
            {title}
          </th>
        )}
      </For>
    </tr>
  </thead>
);
