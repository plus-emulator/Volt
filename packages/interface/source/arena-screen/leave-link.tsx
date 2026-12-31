import { LinkButton } from '../link-button/link-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './leave-link.module.css';

export const LeaveLink = (props: { readonly onLeave: () => void }) => {
  const readText = useWindowTexts();
  return (
    <span class={styles['leave']}>
      <LinkButton onPress={props.onLeave}>{readText('snowwar.leave_game')}</LinkButton>
    </span>
  );
};
