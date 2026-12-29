import type { ChatRecordLine } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { TextField } from '../text-field/text-field.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import styles from './staff-panel.module.css';

interface ChatRecordProps {
  readonly lines: readonly ChatRecordLine[] | undefined;
}

const ROW_HEIGHT = 56;

export const ChatRecord = (props: ChatRecordProps) => {
  const [query, setQuery] = createSignal('');
  const foundLines = createMemo(() => {
    const wanted = query().trim().toLowerCase();
    return (props.lines ?? []).filter(({ playerName, roomName, text }) =>
      `${roomName} ${playerName}: ${text}`.toLowerCase().includes(wanted),
    );
  });
  return (
    <>
      <TextField type="search" label="Search a room, name or words" text={query()} onInput={setQuery} />
      <div class={styles['rows']}>
        <Well>
          <Show
            when={foundLines().length > 0}
            fallback={<p class={styles['empty']}>{props.lines ? 'No lines found.' : 'Loading the chat…'}</p>}
          >
            <VirtualGrid entries={foundLines()} cellHeight={ROW_HEIGHT}>
              {(line) => (
                <p class={[styles['line'], line().isHighlighted && styles['highlighted']]}>
                  {line().time} · {line().roomName}
                  <br />
                  <b>{line().playerName}:</b> {line().text}
                </p>
              )}
            </VirtualGrid>
          </Show>
        </Well>
      </div>
    </>
  );
};
