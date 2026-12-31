import { loadPanelArt } from '../panel-art.ts';
import styles from './chat-help.module.css';

export const ChatHelp = (props: { readonly onPress: () => void }) => {
  loadPanelArt('frame-help');
  return (
    <button class={styles['help']} type="button" aria-label="Help" onClick={() => props.onPress()}>
      <span class={styles['picture']}>?</span>
    </button>
  );
};
