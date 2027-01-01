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

const LOCK_PATH = 'furniextras/unlocked_image.png';

export const FriendLockPanel = (props: FriendLockPanelProps) => {
  const readText = useWindowTexts();
  const [isMissing, setIsMissing] = createSignal(false);
  return (
    <QuestionPanel
      title={readText('friend.furniture.confirm.lock.caption')}
      look="friendLock"
      refusal={readText('friend.furniture.confirm.lock.button.cancel')}
      consent={readText('friend.furniture.confirm.lock.button.confirm')}
      onRefuse={() => props.controls.commands.answerFriendLock(props.lock, false)}
      onConsent={() => props.controls.commands.answerFriendLock(props.lock, true)}
    >
      {readText('friend.furniture.confirm.lock.subtitle')}
      <Show when={!isMissing()}>
        <img
          class={styles['lock']}
          src={props.controls.locateImage(LOCK_PATH)}
          alt=""
          onError={() => setIsMissing(true)}
        />
      </Show>
    </QuestionPanel>
  );
};
