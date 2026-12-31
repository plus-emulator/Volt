import { useWindowTexts } from '../window-texts.tsx';
import styles from './past-chat-tray.module.css';

export const IgnoreButton = (props: { readonly onPress: () => void }) => {
  const readText = useWindowTexts();
  return (
    <button
      type="button"
      class={styles['ignore']}
      data-ignore
      aria-label={readText('chat.ignore_user.confirm.title')}
      onClick={() => props.onPress()}
    />
  );
};
