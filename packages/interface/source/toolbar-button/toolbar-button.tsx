import { createUniqueId, type Element as SolidElement } from 'solid-js';
import styles from './toolbar-button.module.css';

interface ToolbarButtonProps {
  readonly icon: SolidElement;
  readonly title: string;
  readonly isPressed?: boolean;
  readonly isDisabled?: boolean;
  readonly children?: SolidElement;
  readonly onPress: () => void;
}

export const ToolbarButton = (props: ToolbarButtonProps) => {
  const buttonId = createUniqueId();
  const countId = createUniqueId();
  return (
    <button
      id={buttonId}
      class={styles['button']}
      type="button"
      title={props.title}
      aria-label={props.title}
      aria-labelledby={`${buttonId} ${countId}`}
      aria-pressed={props.isPressed ? 'true' : undefined}
      disabled={props.isDisabled}
      onClick={() => props.onPress()}
    >
      {props.icon}
      <span id={countId}>{props.children}</span>
    </button>
  );
};
