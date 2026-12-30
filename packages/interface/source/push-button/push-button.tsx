import { type Element as SolidElement, untrack } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import styles from './push-button.module.css';

const LOOK_ART = { thick: 'alert', etched: 'etched-buttons' };

interface PushButtonProps {
  readonly children: SolidElement;
  readonly label?: string;
  readonly isDisabled?: boolean;
  readonly isPressed?: boolean;
  readonly isMainAction?: boolean;
  readonly look?: keyof typeof LOOK_ART | undefined;
  readonly onPress: () => void;
}

export const PushButton = (props: PushButtonProps) => {
  const look = untrack(() => props.look);
  if (look) loadPanelArt(LOOK_ART[look]);
  return (
    <button
      class={styles['button']}
      type="button"
      aria-label={props.label}
      title={props.label}
      disabled={props.isDisabled}
      aria-pressed={props.isPressed ? 'true' : undefined}
      data-look={look}
      data-main-action={props.isMainAction ? '' : undefined}
      onClick={() => props.onPress()}
    >
      {props.children}
    </button>
  );
};
