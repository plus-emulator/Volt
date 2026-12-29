import { PushButton } from '../push-button/push-button.tsx';
import styles from './friend-list-footer.module.css';

export const MeetingOffer = (props: { readonly onAccept: () => void }) => (
  <section class={styles['footer']}>
    <span>Looking for a new friend? Search for a name, or go to a room where people are.</span>
    <PushButton onPress={props.onAccept}>Meet people</PushButton>
  </section>
);
