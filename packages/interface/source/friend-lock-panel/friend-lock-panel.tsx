import type { FriendLockContent } from '@volt/world';
import type { ContentsControls } from '../contents-controls.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';

interface FriendLockPanelProps {
  readonly lock: FriendLockContent;
  readonly controls: ContentsControls;
}

export const FriendLockPanel = (props: FriendLockPanelProps) => (
  <QuestionPanel
    title="Lock it together"
    frame="illumina"
    refusal="Cancel"
    consent={props.lock.isConfirmed ? 'Waiting…' : 'Lock it'}
    isDisabled={props.lock.isConfirmed}
    onRefuse={() => props.controls.answerFriendLock(props.lock, false)}
    onConsent={() => props.controls.answerFriendLock(props.lock, true)}
  >
    Your names and today’s date are engraved for good when you both agree.
  </QuestionPanel>
);
