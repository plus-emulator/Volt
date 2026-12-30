import { isComposing } from '../is-composing.ts';
import styles from './text-field.module.css';

interface LongTextFieldProps {
  readonly label: string;
  readonly text: string;
  readonly longestText: number;
  readonly hint?: string;
  readonly onInput: (text: string) => void;
  readonly onLeave?: () => void;
  readonly onFinish?: (field: HTMLElement) => void;
}

export const LongTextField = (props: LongTextFieldProps) => (
  <textarea
    class={[styles['field'], styles['long']]}
    aria-label={props.label}
    placeholder={props.hint}
    rows="3"
    value={props.text}
    maxlength={props.longestText}
    onInput={(event) => props.onInput(event.currentTarget.value)}
    onBlur={() => props.onLeave?.()}
    onKeyDown={(event) => {
      if (event.key !== 'Enter' || isComposing(event) || !props.onFinish) return;
      event.preventDefault();
      props.onFinish(event.currentTarget);
    }}
  />
);
