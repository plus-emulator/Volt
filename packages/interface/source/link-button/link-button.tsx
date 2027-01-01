import type { Element as SolidElement } from 'solid-js';
import styles from './link-button.module.css';
import '../window-foundation.css';

interface LinkButtonProps {
  readonly children: SolidElement;
  readonly isAlarming?: boolean;
  readonly isDisabled?: boolean;
  readonly onPress: () => void;
}

export const LinkButton = (props: LinkButtonProps) => (
  <button
    class={styles['link']}
    type="button"
    data-alarming={props.isAlarming ? '' : undefined}
    disabled={props.isDisabled}
    onClick={() => props.onPress()}
  >
    {props.children}
  </button>
);
