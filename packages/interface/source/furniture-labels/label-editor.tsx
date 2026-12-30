import type { FurnitureLabel, LabelStyle } from '@volt/world';
import { createMemo, createSignal, onCleanup } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { WiredRoomControls } from '../wired-room-controls.ts';
import { writeColorCode } from '../write-color.ts';
import styles from './furniture-labels.module.css';

interface LabelEditorProps {
  readonly label: FurnitureLabel;
  readonly controls: WiredRoomControls['labels'];
}

const LONGEST_TEXT = 1000;
const LABEL_COLORS = [
  { textKey: 'widget.furniture_label.settings.color.blue', hexCode: '414a80' },
  { textKey: 'widget.furniture_label.settings.color.teal', hexCode: '28766f' },
  { textKey: 'widget.furniture_label.settings.color.green', hexCode: '3f7044' },
  { textKey: 'widget.furniture_label.settings.color.gold', hexCode: '806d32' },
  { textKey: 'widget.furniture_label.settings.color.orange', hexCode: '80513a' },
  { textKey: 'widget.furniture_label.settings.color.red', hexCode: '803e4a' },
  { textKey: 'widget.furniture_label.settings.color.purple', hexCode: '684780' },
  { textKey: 'widget.furniture_label.settings.color.charcoal', hexCode: '555555' },
] as const;

export const LabelEditor = (props: LabelEditorProps) => {
  const readText = useWindowTexts();
  const colors = createMemo(() => LABEL_COLORS.map(({ hexCode, textKey }) => ({ hexCode, name: readText(textKey) })));
  const readers = () => [
    { value: 'everyone', title: readText('widget.furniture_label.settings.visibility.everyone') },
    { value: 'wired', title: readText('widget.furniture_label.settings.visibility.wired') },
  ];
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
        placeholder={readText('widget.furniture_label.placeholder')}
        rows="4"
        maxlength={LONGEST_TEXT}
        value={text()}
        onInput={(event) => setText(event.currentTarget.value)}
        onChange={save}
      />
      <ColorChoice
        options={colors()}
        chosenCode={writeColorCode(props.label.color)}
        onChoose={(hexCode) => change({ color: Number.parseInt(hexCode, 16) })}
      />
      <SelectField
        title={readText('widget.furniture_label.settings.visibility')}
        options={readers()}
        value={props.label.isForEveryone ? 'everyone' : 'wired'}
        onChange={(reader) => change({ isForEveryone: reader === 'everyone' })}
      />
      <CheckField
        title={readText('widget.furniture_label.settings.always_open')}
        isChecked={props.label.isAlwaysOpen}
        isDisabled={!props.label.isForEveryone}
        onChange={(isAlwaysOpen) => change({ isAlwaysOpen })}
      />
    </div>
  );
};
