import type { PastSpeech } from '@volt/world';
import { Show } from 'solid-js';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './chat-report-panel.module.css';

interface RoomHeading {
  readonly roomName: string;
}

type ReportRow = PastSpeech | RoomHeading;

interface ReportLinesProps {
  readonly lines: readonly PastSpeech[];
  readonly roomNames: ReadonlyMap<number, string>;
  readonly chosenIds: ReadonlySet<number>;
  readonly onToggle: (id: number) => void;
}

const ROW_HEIGHT = 24;

const listRows = (speeches: readonly PastSpeech[], roomNames: ReadonlyMap<number, string>): ReportRow[] =>
  speeches.flatMap((speech, position) =>
    speeches[position - 1]?.roomId === speech.roomId
      ? [speech]
      : [{ roomName: roomNames.get(speech.roomId) ?? '' }, speech],
  );

const asSpeech = (row: ReportRow): PastSpeech | undefined => ('speaker' in row ? row : undefined);

const nameRoom = (row: ReportRow): string => ('roomName' in row ? row.roomName : '');

export const ReportLines = (props: ReportLinesProps) => (
  <VirtualGrid entries={listRows(props.lines, props.roomNames)} cellHeight={ROW_HEIGHT}>
    {(row) => (
      <Show when={asSpeech(row())} fallback={<h4 class={styles['roomName']}>Room: {nameRoom(row())}</h4>}>
        {(line) => (
          <button
            type="button"
            class={styles['line']}
            aria-pressed={props.chosenIds.has(line().id) ? 'true' : 'false'}
            onClick={() => props.onToggle(line().id)}
          >
            {line().speaker.name}: {line().text}
          </button>
        )}
      </Show>
    )}
  </VirtualGrid>
);
