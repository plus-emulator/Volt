import type { FriendLockContent } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import type { ContentsControls } from '../contents-controls.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './friend-lock-panel.module.css';

interface FriendLockPanelProps {
  readonly lock: FriendLockContent;
  readonly controls: ContentsControls;
}

const OPEN_LOCK_PATH = 'furniextras/unlocked_image.png';
const CLOSED_LOCK_PATH = 'furniextras/locked_image.png';

export const FriendLockPanel = (props: FriendLockPanelProps) => {
  const readText = useWindowTexts();
  const [missingPath, setMissingPath] = createSignal<string>();
  const path = () => (props.lock.hasFriendConfirmed ? CLOSED_LOCK_PATH : OPEN_LOCK_PATH);
  return (
    <QuestionPanel
      title={readText('friend.furniture.confirm.lock.caption')}
      look="friendLock"
      refusal={readText('friend.furniture.confirm.lock.button.cancel')}
      consent={readText('friend.furniture.confirm.lock.button.confirm')}
      onRefuse={() => props.controls.answerFriendLock(props.lock, false)}
      onConsent={() => props.controls.answerFriendLock(props.lock, true)}
    >
      {readText('friend.furniture.confirm.lock.subtitle')}
      <Show when={missingPath() !== path()}>
        <img
          class={styles['lock']}
          src={props.controls.locateImage(path())}
          alt=""
          onError={() => setMissingPath(path())}
        />
      </Show>
      <Show when={props.lock.hasFriendConfirmed}>
        <span class={styles['message']}>{readText('friend.furniture.confirm.lock.other.locked')}</span>
      </Show>
    </QuestionPanel>
  );
};
