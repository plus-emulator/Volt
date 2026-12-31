import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-wait.module.css';

export const RoomWait = () => {
  const text = useWindowTexts();
  return (
    <main class={styles['wait']}>
      <output class={styles['message']}>{text('room.loading')}</output>
    </main>
  );
};
