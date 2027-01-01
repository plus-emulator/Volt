import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './friend-list-footer.module.css';

export const MeetingOffer = (props: { readonly onAccept: () => void }) => {
  const readText = useWindowTexts();
  return (
    <section class={styles['offer']}>
      <span>{readText('friend.bar.find.text')}</span>
      <PushButton onPress={props.onAccept}>{readText('friend.bar.find.button')}</PushButton>
    </section>
  );
};
