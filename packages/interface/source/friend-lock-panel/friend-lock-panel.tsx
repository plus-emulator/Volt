import type { FriendLockContent } from '@volt/world';
import type { ContentsControls } from '../contents-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';

interface FriendLockPanelProps {
  readonly lock: FriendLockContent;
  readonly controls: ContentsControls;
}

export const FriendLockPanel = (props: FriendLockPanelProps) => {
  loadPanelArt('etched-buttons');
  return (
    <QuestionPanel
      title="Lock it together"
      look="friendLock"
      refusal="Cancel"
      consent={props.lock.isConfirmed ? 'Waiting…' : 'Lock it'}
      isDisabled={props.lock.isConfirmed}
      onRefuse={() => props.controls.answerFriendLock(props.lock, false)}
      onConsent={() => props.controls.answerFriendLock(props.lock, true)}
    >
      When you both agree, your names stay on it for good.
    </QuestionPanel>
  );
};
