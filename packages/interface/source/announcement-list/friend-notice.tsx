import { PlayerFace } from '../player-face/player-face.tsx';
import { useWording, type Wording } from '../window-texts.tsx';
import styles from './friend-notice.module.css';
import { NoticePlace, type NoticePlaceProps } from './notice-place.tsx';

interface FriendNoticeProps extends NoticePlaceProps {
  readonly message: Wording;
  readonly figure: string;
}

const SHOWN_MILLISECONDS = 8800;

export const FriendNotice = (props: FriendNoticeProps) => {
  const write = useWording();
  return (
    <NoticePlace shownMilliseconds={SHOWN_MILLISECONDS} isCrowdedOut={props.isCrowdedOut} onFade={props.onFade}>
      {(leave) => (
        <span class={styles['card']} data-look="friend">
          <button class={styles['swipe']} type="button" aria-label="Put away" onClick={() => leave('swiped')} />
          <button class={styles['message']} type="button" onClick={() => leave('faded')}>
            {write(props.message)}
            <span class={styles['face']}>
              <PlayerFace figure={props.figure} />
            </span>
          </button>
        </span>
      )}
    </NoticePlace>
  );
};
