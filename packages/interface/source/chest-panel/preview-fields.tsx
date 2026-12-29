import { Show } from 'solid-js';
import { NumberField } from '../number-field/number-field.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import type { ChestFieldsProps } from './chest-fields-props.ts';

const NO_PREVIEW = 0;
const MOST_PREVIEWED = 4;

const PREVIEW_MODES: readonly SelectOption<number>[] = [
  { value: NO_PREVIEW, title: 'Nothing' },
  { value: 1, title: 'Random furniture' },
  { value: 2, title: 'Random furniture, all different' },
  { value: 3, title: 'The newest furniture' },
  { value: 4, title: 'The newest furniture, all different' },
  { value: 5, title: 'The oldest furniture' },
  { value: 6, title: 'The oldest furniture, all different' },
  { value: 7, title: 'What Wired gives next' },
];

export const PreviewFields = (props: ChestFieldsProps) => (
  <>
    <SelectField
      title="An open chest shows"
      options={PREVIEW_MODES}
      value={props.settings.previewMode}
      onChange={(previewMode) => props.onChange({ previewMode })}
    />
    <Show when={props.settings.previewMode !== NO_PREVIEW}>
      <NumberField
        title="How many pieces it shows"
        least={1}
        most={MOST_PREVIEWED}
        value={props.settings.previewAmount}
        onChange={(previewAmount) => props.onChange({ previewAmount })}
      />
    </Show>
  </>
);
