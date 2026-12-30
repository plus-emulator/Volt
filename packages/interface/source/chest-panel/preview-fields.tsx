import { Show } from 'solid-js';
import { type KeyedOption, nameOptions } from '../name-options.ts';
import { NumberField } from '../number-field/number-field.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { ChestFieldsProps } from './chest-fields-props.ts';

const NO_PREVIEW = 0;
const MOST_PREVIEWED = 4;

const PREVIEW_MODES: readonly KeyedOption<number>[] = [
  { value: NO_PREVIEW, title: 'wiredchests.settings.appearance.preview.0' },
  { value: 1, title: 'wiredchests.settings.appearance.preview.1' },
  { value: 2, title: 'wiredchests.settings.appearance.preview.2' },
  { value: 3, title: 'wiredchests.settings.appearance.preview.3' },
  { value: 4, title: 'wiredchests.settings.appearance.preview.4' },
  { value: 5, title: 'wiredchests.settings.appearance.preview.5' },
  { value: 6, title: 'wiredchests.settings.appearance.preview.6' },
  { value: 7, title: 'wiredchests.settings.appearance.preview.7' },
];

export const PreviewFields = (props: ChestFieldsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <SelectField
        title={readText('wiredchests.settings.appearance.preview')}
        options={nameOptions(PREVIEW_MODES, readText)}
        value={props.settings.previewMode}
        onChange={(previewMode) => props.onChange({ previewMode })}
      />
      <Show when={props.settings.previewMode !== NO_PREVIEW}>
        <NumberField
          title={readText('wiredchests.settings.appearance.preview_amount')}
          least={1}
          most={MOST_PREVIEWED}
          value={props.settings.previewAmount}
          onChange={(previewAmount) => props.onChange({ previewAmount })}
        />
      </Show>
      <p>{readText('wiredchests.settings.appearance.preview.note')}</p>
    </>
  );
};
