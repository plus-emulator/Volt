import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ColorChoice, type ColorOption } from '../color-choice/color-choice.tsx';
import styles from './note-panel.module.css';

interface NoteToolsProps {
  readonly color: string;
  readonly hasColors: boolean;
  readonly onColor: (color: string) => void;
  readonly onThrowAway: () => void;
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
    <button class={styles['bin']} type="button" title="Throw away" onClick={() => props.onThrowAway()}>
      <ArtIcon name="note-paper-bin" title="🗑" />
    </button>
    <Show when={props.hasColors}>
      <ColorChoice options={NOTE_COLORS} chosenCode={props.color} onChoose={props.onColor} />
    </Show>
  </div>
);
