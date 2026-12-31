import type { FurnitureLabel } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { writeHexColor } from '../write-color.ts';
import styles from './furniture-labels.module.css';

interface LabelBubbleProps {
  readonly label: FurnitureLabel;
  readonly isOpen: boolean;
  readonly canWrite: boolean;
  readonly onWrite: (furnitureId: number, text: string) => void;
}

const LONGEST_TEXT = 1000;

export const LabelBubble = (props: LabelBubbleProps) => {
  const readText = useWindowTexts();
  let hasTyped = false;
  const [text, setText] = createSignal<string>((typed = '') => {
    const { text: saved } = props.label;
    return hasTyped ? typed : saved;
  });
  const save = (): void => {
    if (hasTyped && text() !== props.label.text) props.onWrite(props.label.furnitureId, text());
    hasTyped = false;
  };
  onCleanup(save);
  return (
    <div
      class={styles['label']}
      data-open={props.isOpen ? '' : undefined}
      style={{ '--label-color': writeHexColor(props.label.color) }}
    >
      <textarea
        class={[styles['text'], scrollStyles['thin']]}
        aria-label={readText('widget.furniture_label.placeholder')}
        placeholder={props.canWrite ? readText('widget.furniture_label.placeholder') : ''}
        readonly={!props.canWrite}
        inert={!props.isOpen}
        maxlength={LONGEST_TEXT}
        value={text()}
        onInput={(event) => {
          hasTyped = true;
          setText(event.currentTarget.value);
        }}
        onChange={save}
      />
    </div>
  );
};
