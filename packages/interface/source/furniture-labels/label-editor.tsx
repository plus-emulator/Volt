import type { FurnitureLabel, LabelStyle } from '@volt/world';
import { createMemo, createSignal, onCleanup } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { ColorChoice, type ColorOption } from '../color-choice/color-choice.tsx';
import type { WiredRoomControls } from '../wired-room-controls.ts';
import { writeColorCode } from '../write-color.ts';
import styles from './furniture-labels.module.css';

interface LabelEditorProps {
  readonly label: FurnitureLabel;
  readonly controls: WiredRoomControls['labels'];
}

const LONGEST_TEXT = 1000;
const LABEL_COLORS: readonly ColorOption[] = [
  { name: 'Blue', hexCode: '414a80' },
  { name: 'Teal', hexCode: '28766f' },
  { name: 'Green', hexCode: '3f7044' },
  { name: 'Gold', hexCode: '806d32' },
  { name: 'Orange', hexCode: '80513a' },
  { name: 'Red', hexCode: '803e4a' },
  { name: 'Purple', hexCode: '684780' },
  { name: 'Charcoal', hexCode: '555555' },
];

export const LabelEditor = (props: LabelEditorProps) => {
  const savedText = createMemo(() => props.label.text);
  const [text, setText] = createSignal(() => savedText());
  const save = (): void => {
    if (text() !== savedText()) props.controls.write(props.label.furnitureId, text());
  };
  const change = (part: Partial<LabelStyle>): void => {
    props.controls.style(props.label.furnitureId, { ...props.label, ...part });
  };
  onCleanup(save);
  return (
    <div class={styles['editor']}>
      <textarea
        class={styles['field']}
        aria-label="Text of the label"
        placeholder="Write something…"
        rows="4"
        maxlength={LONGEST_TEXT}
        value={text()}
        onInput={(event) => setText(event.currentTarget.value)}
        onChange={save}
      />
      <ColorChoice
        options={LABEL_COLORS}
        chosenCode={writeColorCode(props.label.color)}
        onChoose={(hexCode) => change({ color: Number.parseInt(hexCode, 16) })}
      />
      <CheckField
        title="Everyone can read it"
        isChecked={props.label.isForEveryone}
        onChange={(isForEveryone) => change({ isForEveryone })}
      />
      <CheckField
        title="Always open"
        isChecked={props.label.isAlwaysOpen}
        isDisabled={!props.label.isForEveryone}
        onChange={(isAlwaysOpen) => change({ isAlwaysOpen })}
      />
    </div>
  );
};
