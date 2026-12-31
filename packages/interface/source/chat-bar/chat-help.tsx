import { HelpButton } from '../help-button/help-button.tsx';
import styles from './chat-help.module.css';

export const ChatHelp = (props: { readonly onPress: () => void }) => (
  <HelpButton class={styles['help']} onPress={props.onPress} />
);
