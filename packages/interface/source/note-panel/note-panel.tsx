import type { NoteContent, Room } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { ContentsControls } from '../contents-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import styles from './note-panel.module.css';
import { NoteTools } from './note-tools.tsx';

interface NotePanelProps {
  readonly note: NoteContent;
  readonly canWrite: boolean;
  readonly room: Room;
  readonly controls: ContentsControls;
}

const LONGEST_TEXT = 500;
const PLAIN_PAPER = 'paper';
const PRINTED_PAPERS = ['dreams', 'juninas', 'shakesp', 'vd', 'xmas'];

export const NotePanel = (props: NotePanelProps) => {
  loadPanelArt('notes');
  const [text, setText] = createSignal(() => props.note.text);
  const finder = createMemo(() => props.controls.loadFurnitureFinder());
  const paper = createMemo(() => {
    const typeId = props.room.wallFurniture.get(props.note.furnitureId)?.typeId;
    return PRINTED_PAPERS.find((name) => finder()(`post_it_${name}`)?.typeId === typeId) ?? PLAIN_PAPER;
  });
  const write = (box: HTMLTextAreaElement): void => {
    if (box.scrollHeight > box.clientHeight) box.value = box.value.slice(0, -1);
    setText(box.value);
  };
  const isPlain = () => paper() === PLAIN_PAPER;
  return (
    <Panel title="Note" art={`note-${paper()}`} onClose={props.controls.close}>
      <div
        class={styles['note']}
        data-paper={paper()}
        style={{ '--color-note': isPlain() ? `#${props.note.color}` : undefined }}
      >
        <Show when={props.canWrite}>
          <NoteTools note={{ ...props.note, text: text() }} hasColors={isPlain()} controls={props.controls} />
        </Show>
        <textarea
          class={styles['text']}
          aria-label="Text of the note"
          maxlength={LONGEST_TEXT}
          readonly={!props.canWrite}
          value={text()}
          onInput={(event) => write(event.currentTarget)}
          onChange={() => props.controls.commands.writeNote({ ...props.note, text: text() })}
        />
      </div>
    </Panel>
  );
};
