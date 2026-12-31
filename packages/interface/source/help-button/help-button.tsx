import type { JSX } from '@solidjs/web';
import { loadPanelArt } from '../panel-art.ts';
import styles from './help-button.module.css';

interface HelpButtonProps {
  readonly class: JSX.ClassValue;
  readonly onPress: () => void;
}

export const HelpButton = (props: HelpButtonProps) => {
  loadPanelArt('frame-help');
  return (
    <button
      class={[styles['help'], props.class]}
      type="button"
      aria-label="Help"
      onPointerDown={(event) => event.stopPropagation()}
      onClick={() => props.onPress()}
    >
      <span class={styles['picture']}>?</span>
    </button>
  );
};
