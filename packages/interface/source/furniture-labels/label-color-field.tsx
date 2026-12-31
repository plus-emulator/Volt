import { useWindowTexts } from '../window-texts.tsx';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import { writeHexColor } from '../write-color.ts';
import styles from './furniture-labels.module.css';

interface LabelColorFieldProps {
  readonly color: number;
  readonly onChange: (color: number) => void;
}

const COLORS = [
  { textKey: 'widget.furniture_label.settings.color.blue', value: 0x41_4a_80 },
  { textKey: 'widget.furniture_label.settings.color.teal', value: 0x28_76_6f },
  { textKey: 'widget.furniture_label.settings.color.green', value: 0x3f_70_44 },
  { textKey: 'widget.furniture_label.settings.color.gold', value: 0x80_6d_32 },
  { textKey: 'widget.furniture_label.settings.color.orange', value: 0x80_51_3a },
  { textKey: 'widget.furniture_label.settings.color.red', value: 0x80_3e_4a },
  { textKey: 'widget.furniture_label.settings.color.purple', value: 0x68_47_80 },
  { textKey: 'widget.furniture_label.settings.color.charcoal', value: 0x55_55_55 },
] as const;

export const LabelColorField = (props: LabelColorFieldProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <h4 class={styles['heading']}>{readText('widget.furniture_label.settings.color')}</h4>
      <div class={styles['color']}>
        <WiredSelect<number>
          title={readText('widget.furniture_label.settings.color')}
          options={COLORS.map(({ textKey, value }) => ({ value, title: readText(textKey) }))}
          value={props.color}
          onChange={props.onChange}
        />
        <span class={styles['preview']} style={{ '--label-color': writeHexColor(props.color) }} />
      </div>
    </>
  );
};
