import type { NoteContent } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ColorChoice, type ColorOption } from '../color-choice/color-choice.tsx';
import type { ContentsControls } from '../contents-controls.ts';
import styles from './note-panel.module.css';

interface NoteToolsProps {
  readonly note: NoteContent;
  readonly hasColors: boolean;
  readonly controls: Pick<ContentsControls, 'commands'>;
}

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

export const NoteTools = (props: NoteToolsProps) => (
  <div class={styles['tools']}>
    <button
      class={styles['bin']}
      type="button"
      title="Throw away"
      onClick={() => props.controls.commands.removeNote(props.note.furnitureId)}
    >
      <ArtIcon name="note-paper-bin" title="🗑" />
    </button>
    <Show when={props.hasColors}>
      <ColorChoice
        options={NOTE_COLORS}
        chosenCode={props.note.color}
        onChoose={(color) => props.controls.commands.writeNote({ ...props.note, color })}
      />
    </Show>
  </div>
);
