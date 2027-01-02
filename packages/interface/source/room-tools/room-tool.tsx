import type { Element as SolidElement } from 'solid-js';
import styles from './room-tools.module.css';

interface RoomToolProps {
  readonly icon: SolidElement;
  readonly title: string;
  readonly isPressed?: boolean;
  readonly isDisabled?: boolean;
  readonly children?: SolidElement;
  readonly onPress: () => void;
}

export const RoomTool = (props: RoomToolProps) => (
  <button
    class={styles['tool']}
    data-part="room-tool"
    type="button"
    disabled={props.isDisabled}
    aria-pressed={props.isPressed ? 'true' : undefined}
    onClick={() => props.onPress()}
  >
    <span class={styles['icon']} aria-hidden="true">
      {props.icon}
    </span>
    <span class={styles['title']}>{props.title}</span>
    {props.children}
  </button>
);
