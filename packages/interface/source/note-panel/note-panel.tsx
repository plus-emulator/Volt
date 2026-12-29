import type { NoteContent } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ColorChoice, type ColorOption } from '../color-choice/color-choice.tsx';
import type { ContentsControls } from '../contents-controls.ts';
import { Panel } from '../panel/panel.tsx';
import styles from './note-panel.module.css';

interface NotePanelProps {
  readonly note: NoteContent;
  readonly canWrite: boolean;
  readonly controls: ContentsControls;
}

const LONGEST_TEXT = 500;
const NOTE_COLORS: readonly ColorOption[] = [
  { name: 'Blue', hexCode: '9CCEFF' },
  { name: 'Pink', hexCode: 'FF9CFF' },
  { name: 'Green', hexCode: '9CFF9C' },
  { name: 'Yellow', hexCode: 'FFFF33' },
  { name: 'White', hexCode: 'FFFFFF' },
  { name: 'Red', hexCode: 'FF9C9C' },
  { name: 'Orange', hexCode: 'FFCC66' },
  { name: 'Cyan', hexCode: '9CFFFF' },
];

export const NotePanel = (props: NotePanelProps) => {
  const [text, setText] = createSignal(() => props.note.text);
  return (
    <Panel title="Note" art="sticky-note" onClose={props.controls.contents.close}>
      <div class={styles['note']} style={{ '--color-note': `#${props.note.color}` }}>
        <Show when={props.canWrite}>
          <div class={styles['tools']}>
            <button
              class={styles['bin']}
              type="button"
              title="Throw away"
              onClick={() => props.controls.removeNote(props.note.furnitureId)}
            >
              <ArtIcon name="sticky-note-bin" title="🗑" />
            </button>
            <ColorChoice
              options={NOTE_COLORS}
              chosenCode={props.note.color}
              onChoose={(color) => props.controls.writeNote({ ...props.note, text: text(), color })}
            />
          </div>
        </Show>
        <textarea
          class={styles['text']}
          aria-label="Text of the note"
          maxlength={LONGEST_TEXT}
          readonly={!props.canWrite}
          value={text()}
          onInput={(event) => setText(event.currentTarget.value)}
          onChange={() => props.controls.writeNote({ ...props.note, text: text() })}
        />
      </div>
    </Panel>
  );
};
