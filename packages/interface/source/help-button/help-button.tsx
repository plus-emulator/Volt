import type { JSX } from '@solidjs/web';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { loadPanelArt } from '../panel-art.ts';
import styles from './help-button.module.css';

interface HelpButtonProps {
  readonly class: JSX.ClassValue;
  readonly onPress: () => void;
}

export const HelpButton = (props: HelpButtonProps) => {
  loadPanelArt('frame-help');
  const readText = useFirstRoomTexts();
  return (
    <button
      class={[styles['help'], props.class]}
      data-part="help"
      type="button"
      aria-label={readText('toolbar.help')}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={() => props.onPress()}
    >
      <span class={styles['picture']}>?</span>
    </button>
  );
};
