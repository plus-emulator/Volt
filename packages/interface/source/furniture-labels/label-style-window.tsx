import type { FurnitureLabel, LabelStyle } from '@volt/world';
import { createSignal, untrack } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import styles from './furniture-labels.module.css';
import { LabelColorField } from './label-color-field.tsx';

interface LabelStyleWindowProps {
  readonly label: FurnitureLabel;
  readonly onSave: (style: LabelStyle) => void;
  readonly onClose: () => void;
}

const RULES: WindowRules = { size: [320, 220], place: 'center', margins: [30, 1, 1] };
const READERS = [
  { textKey: 'widget.furniture_label.settings.visibility.everyone', value: 'everyone' },
  { textKey: 'widget.furniture_label.settings.visibility.wired', value: 'wired' },
] as const;

export const LabelStyleWindow = (props: LabelStyleWindowProps) => {
  loadPanelArt('wired', 'furniture-label');
  const readText = useWindowTexts();
  const [style, setStyle] = createSignal<LabelStyle>(untrack(() => props.label));
  const change = (part: Partial<LabelStyle>): void => {
    setStyle((previous) => ({ ...previous, ...part }));
  };
  const save = (): void => {
    props.onSave(style());
    props.onClose();
  };
  return (
    <Panel
      title={readText('widget.furniture_label.settings.title')}
      frame="illumina"
      rules={RULES}
      onClose={props.onClose}
    >
      <div class={styles['settings']}>
        <LabelColorField color={style().color} onChange={(color) => change({ color })} />
        <h4 class={styles['heading']}>{readText('widget.furniture_label.settings.visibility')}</h4>
        <WiredSelect
          title={readText('widget.furniture_label.settings.visibility')}
          options={READERS.map(({ textKey, value }) => ({ value, title: readText(textKey) }))}
          value={style().isForEveryone ? 'everyone' : 'wired'}
          onChange={(reader) => change({ isForEveryone: reader === 'everyone' })}
        />
        <div class={styles['constancy']}>
          <CheckField
            title={readText('widget.furniture_label.settings.always_open')}
            isChecked={style().isAlwaysOpen}
            isDisabled={!style().isForEveryone}
            onChange={(isAlwaysOpen) => change({ isAlwaysOpen })}
          />
        </div>
        <footer class={styles['footer']}>
          <LookButton look="thick" onPress={props.onClose}>
            {readText('generic.cancel')}
          </LookButton>
          <LookButton look="thick" isMainAction onPress={save}>
            {readText('wiredfurni.ready')}
          </LookButton>
        </footer>
      </div>
    </Panel>
  );
};
