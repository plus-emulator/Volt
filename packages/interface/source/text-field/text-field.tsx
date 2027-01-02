import { isComposing } from '../is-composing.ts';
import { focusAtOpen } from './focus-at-open.ts';
import styles from './text-field.module.css';

interface TextFieldProps {
  readonly type: 'search' | 'password' | 'text' | 'number';
  readonly label: string;
  readonly hint?: string;
  readonly text?: string;
  readonly longestText?: number;
  readonly step?: number;
  readonly isDisabled?: boolean;
  readonly isFocusedAtOpen?: boolean;
  readonly onInput: (text: string) => void;
  readonly keyActions?: Readonly<Record<string, () => void>>;
  readonly onEnter?: () => void;
  readonly onLeave?: () => void;
}

export const TextField = (props: TextFieldProps) => (
  <input
    ref={focusAtOpen(() => props.isFocusedAtOpen)}
    class={styles['field']}
    data-part="field"
    type={props.type}
    placeholder={props.hint ?? props.label}
    aria-label={props.label}
    autocomplete="off"
    value={props.text ?? ''}
    step={props.step}
    maxlength={props.longestText}
    disabled={props.isDisabled}
    onInput={(event) => props.onInput(event.currentTarget.value)}
    onBlur={() => props.onLeave?.()}
    onKeyDown={(event) => {
      const act = event.key === 'Enter' && props.onEnter ? props.onEnter : props.keyActions?.[event.key];
      if (!act || isComposing(event)) return;
      event.preventDefault();
      act();
    }}
  />
);
