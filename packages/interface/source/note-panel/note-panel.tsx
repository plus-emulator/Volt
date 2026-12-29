import type { NoteContent } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ColorChoice, type ColorOption } from '../color-choice/color-choice.tsx';
import type { ContentsControls } from '../contents-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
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
    <Panel title="Note" onClose={props.controls.contents.close}>
      <div class={styles['note']}>
        <textarea
          class={styles['text']}
          aria-label="Text of the note"
          rows="9"
          maxlength={LONGEST_TEXT}
          readonly={!props.canWrite}
          value={text()}
          style={{ background: `#${props.note.color}` }}
          onInput={(event) => setText(event.currentTarget.value)}
          onChange={() => props.controls.writeNote({ ...props.note, text: text() })}
        />
        <Show when={props.canWrite}>
          <ColorChoice
            options={NOTE_COLORS}
            chosenCode={props.note.color}
            onChoose={(color) => props.controls.writeNote({ ...props.note, text: text(), color })}
          />
          <PushButton onPress={() => props.controls.removeNote(props.note.furnitureId)}>Throw away</PushButton>
        </Show>
      </div>
    </Panel>
  );
};
