import type { RoomLogLine } from '@volt/world';
import { Show } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { LOG_LEVELS } from './room-log-kinds.ts';
import styles from './wired-menu-panel.module.css';

const ROW_HEIGHT = 44;

export const RoomLogLines = (props: { readonly lines: readonly RoomLogLine[] }) => (
  <div class={styles['list']}>
    <Show when={props.lines.length > 0} fallback={<p class={styles['text']}>No lines found.</p>}>
      <VirtualGrid entries={props.lines} cellHeight={ROW_HEIGHT}>
        {(line) => (
          <p class={styles['line']} title={line().text}>
            <span>{line().text}</span>
            <small>
              {describeMoment(line().writtenAt)} · {LOG_LEVELS[line().level] ?? line().level}
            </small>
          </p>
        )}
      </VirtualGrid>
    </Show>
  </div>
);
