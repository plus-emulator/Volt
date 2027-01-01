import type { FieldText } from './field-text.ts';
import { NumberInput } from '../number-field/number-input.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import type { NumberRange } from './number-fields.tsx';
import { keptRows } from './plain-fields.tsx';
import { section } from './section.tsx';
import styles from './time-filter.module.css';

interface TimeFilterPlaces extends NumberRange {
  readonly usedAt: number;
  readonly firstAt: number;
}

type FilterMode = 'skip' | 'exact' | 'range';

const readMode = (form: WiredForm, { firstAt, usedAt }: TimeFilterPlaces): FilterMode => {
  if (form.readNumber(usedAt) === 0) return 'skip';
  return form.readNumber(firstAt) === form.readNumber(firstAt + 1) ? 'exact' : 'range';
};

export const timeFilter = (title: FieldText, places: TimeFilterPlaces): WiredField => {
  const { firstAt, least, most, usedAt } = places;
  const limit =
    (written: readonly number[]): WiredField =>
    (props) => (
      <span class={styles['limit']}>
        <NumberInput
          label={props.form.text(title)}
          least={least}
          most={most}
          value={props.form.readNumber(written[0] ?? firstAt)}
          onChange={(value) => {
            for (const at of written) props.form.writeNumber(at, value);
          }}
        />
      </span>
    );
  const options = [
    { value: 'skip', title: 'wiredfurni.params.time.skip' },
    { value: 'exact', title: 'wiredfurni.params.time.exact', beside: [limit([firstAt, firstAt + 1])] },
    {
      value: 'range',
      title: 'wiredfurni.params.time.range',
      beside: [limit([firstAt]), () => <span>-</span>, limit([firstAt + 1])],
    },
  ] as const;
  return section(title, [
    keptRows<FilterMode>(options, {
      read: (form) => readMode(form, places),
      write: (form, mode) => {
        form.writeNumber(usedAt, mode === 'skip' ? 0 : 1);
        if (mode === 'exact') form.writeNumber(firstAt + 1, form.readNumber(firstAt));
      },
    }),
  ]);
};
