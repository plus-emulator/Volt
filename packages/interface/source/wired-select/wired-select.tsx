import { SelectField, type SelectFieldProps } from '../select-field/select-field.tsx';
import styles from './wired-select.module.css';

export const WiredSelect = <Value extends string | number>(props: SelectFieldProps<Value>) => (
  <div class={styles['select']} data-part="wired-select">
    <SelectField {...props} isTitleHidden />
  </div>
);
