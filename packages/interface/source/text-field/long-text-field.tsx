import { isComposing } from '../is-composing.ts';
import { focusAtOpen } from './focus-at-open.ts';
import styles from './text-field.module.css';

interface LongTextFieldProps {
  readonly label: string;
  readonly text: string;
  readonly longestText: number;
  readonly hint?: string;
  readonly isDisabled?: boolean;
  readonly isFocusedAtOpen?: boolean;
  readonly clean?: ((text: string) => string) | undefined;
  readonly onInput: (text: string) => void;
  readonly onLeave?: () => void;
  readonly onFinish?: (field: HTMLElement) => void;
}

const readCleaned = (field: HTMLTextAreaElement, clean: LongTextFieldProps['clean']): string => {
  const cleaned = clean?.(field.value) ?? field.value;
  if (cleaned !== field.value) field.value = cleaned;
  return cleaned;
};

export const LongTextField = (props: LongTextFieldProps) => (
  <textarea
    ref={focusAtOpen(() => props.isFocusedAtOpen)}
    class={[styles['field'], styles['long']]}
    data-part="field"
    aria-label={props.label}
    placeholder={props.hint}
    rows="3"
    value={props.text}
    maxlength={props.longestText}
    disabled={props.isDisabled}
    onInput={(event) => props.onInput(readCleaned(event.currentTarget, props.clean))}
    onBlur={() => props.onLeave?.()}
    onKeyDown={(event) => {
      if (event.key !== 'Enter' || isComposing(event) || !props.onFinish) return;
      event.preventDefault();
      props.onFinish(event.currentTarget);
    }}
  />
);
