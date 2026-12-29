import type { Element as SolidElement } from 'solid-js';
import styles from './choice-box.module.css';

interface ChoiceBoxProps {
  readonly isChosen: boolean;
  readonly children: SolidElement;
  readonly onChange: (isChosen: boolean) => void;
}

export const ChoiceBox = (props: ChoiceBoxProps) => (
  <label class={styles['choice']}>
    <input
      type="checkbox"
      checked={props.isChosen}
      onChange={({ currentTarget }) => props.onChange(currentTarget.checked)}
    />
    {props.children}
  </label>
);
