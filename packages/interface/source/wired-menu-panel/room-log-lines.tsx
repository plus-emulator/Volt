import type { RoomLogLine } from '@volt/world';
import { Show } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import { NotedLine } from '../noted-line/noted-line.tsx';
import { ROOM_LOG_LEVELS } from '../room-log-levels.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './wired-menu-panel.module.css';

const ROW_HEIGHT = 44;

const describeOrigin = ({ level, writtenAt }: RoomLogLine): string =>
  `${describeMoment(writtenAt)} · ${ROOM_LOG_LEVELS[level] ?? level}`;

export const RoomLogLines = (props: { readonly lines: readonly RoomLogLine[] }) => (
  <div class={styles['list']}>
    <Show when={props.lines.length > 0} fallback={<p class={styles['text']}>No lines found.</p>}>
      <VirtualGrid entries={props.lines} cellHeight={ROW_HEIGHT}>
        {(line) => (
          <NotedLine title={line().text} note={describeOrigin(line())}>
            {line().text}
          </NotedLine>
        )}
      </VirtualGrid>
    </Show>
  </div>
);
