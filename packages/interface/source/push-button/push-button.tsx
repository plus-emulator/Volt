import type { Element as SolidElement } from 'solid-js';
import styles from './push-button.module.css';

interface PushButtonProps {
  readonly children: SolidElement;
  readonly label?: string;
  readonly isDisabled?: boolean | undefined;
  readonly isPressed?: boolean;
  readonly isMainAction?: boolean;
  readonly hasFirstFocus?: boolean;
  readonly onPress: () => void;
}

export const PushButton = (props: PushButtonProps) => (
  <button
    class={styles['button']}
    data-part="button"
    type="button"
    aria-label={props.label}
    title={props.label}
    disabled={props.isDisabled}
    autofocus={props.hasFirstFocus ?? false}
    aria-pressed={props.isPressed ? 'true' : undefined}
    data-main-action={props.isMainAction ? '' : undefined}
    onClick={() => props.onPress()}
  >
    {props.children}
  </button>
);
