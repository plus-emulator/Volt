import type { PoleNoteContent } from '@volt/world';
import { createSignal } from 'solid-js';
import type { ContentsControls } from '../contents-controls.ts';
import { NotePaper, PLAIN_PAPER } from './note-paper.tsx';

interface PoleNotePanelProps {
  readonly note: PoleNoteContent;
  readonly controls: Pick<ContentsControls, 'close' | 'commands'>;
}

const NEW_NOTE_COLOR = 'FFFF33';

export const PoleNotePanel = (props: PoleNotePanelProps) => {
  const [text, setText] = createSignal('');
  const [color, setColor] = createSignal(NEW_NOTE_COLOR);
  return (
    <NotePaper
      canWrite
      paper={PLAIN_PAPER}
      color={color()}
      text={text()}
      onWrite={setText}
      onFinish={() => undefined}
      onColor={setColor}
      onThrowAway={props.controls.close}
      onClose={() => props.controls.commands.hangNote(props.note, color(), text())}
    />
  );
};
