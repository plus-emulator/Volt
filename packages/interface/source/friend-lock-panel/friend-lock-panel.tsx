import type { FriendLockContent } from '@volt/world';
import type { ContentsControls } from '../contents-controls.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface FriendLockPanelProps {
  readonly lock: FriendLockContent;
  readonly controls: ContentsControls;
}

export const FriendLockPanel = (props: FriendLockPanelProps) => {
  const readText = useWindowTexts();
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
    </QuestionPanel>
  );
};
