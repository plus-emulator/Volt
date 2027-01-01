import { Show } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import styles from './note-panel.module.css';
import { NoteTools } from './note-tools.tsx';

interface NotePaperProps {
  readonly paper: string;
  readonly color: string;
  readonly text: string;
  readonly canWrite: boolean;
  readonly onWrite: (text: string) => void;
  readonly onFinish: () => void;
  readonly onColor: (color: string) => void;
  readonly onThrowAway: () => void;
  readonly onClose: () => void;
}

export const PLAIN_PAPER = 'paper';
const LONGEST_TEXT = 500;

export const NotePaper = (props: NotePaperProps) => {
  loadPanelArt('notes');
  const write = (box: HTMLTextAreaElement): void => {
    if (box.scrollHeight > box.clientHeight) box.value = box.value.slice(0, -1);
    props.onWrite(box.value);
  };
  const isPlain = () => props.paper === PLAIN_PAPER;
  return (
    <Panel title="Note" art={`note-${props.paper}`} onClose={props.onClose}>
      <div
        class={styles['note']}
        data-paper={props.paper}
        style={{ '--color-note': isPlain() ? `#${props.color}` : undefined }}
      >
        <Show when={props.canWrite}>
          <NoteTools
            color={props.color}
            hasColors={isPlain()}
            onColor={props.onColor}
            onThrowAway={props.onThrowAway}
          />
        </Show>
        <textarea
          class={styles['text']}
          aria-label="Text of the note"
          maxlength={LONGEST_TEXT}
          readonly={!props.canWrite}
          value={props.text}
          onInput={(event) => write(event.currentTarget)}
          onChange={() => props.onFinish()}
        />
      </div>
    </Panel>
  );
};
