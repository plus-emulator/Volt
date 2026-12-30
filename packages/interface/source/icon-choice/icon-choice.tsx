import type { Element as SolidElement } from 'solid-js';
import styles from './icon-choice.module.css';

interface IconChoiceProps {
  readonly icon: SolidElement;
  readonly title: string;
  readonly isPressed?: boolean;
  readonly children?: SolidElement;
  readonly onPress: () => void;
}

export const IconChoice = (props: IconChoiceProps) => (
  <button
    class={styles['choice']}
    type="button"
    aria-pressed={props.isPressed ? 'true' : undefined}
    onClick={({ currentTarget }) => {
      currentTarget.closest<HTMLElement>('[popover]')?.hidePopover();
      props.onPress();
    }}
  >
    <span class={styles['icon']} aria-hidden="true">
      {props.icon}
    </span>
    <span>{props.title}</span>
    {props.children}
  </button>
);
