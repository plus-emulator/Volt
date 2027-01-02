import type { ChatHistory, Player, ReportSubject } from '@volt/world';
import { createMemo, createSignal } from 'solid-js';
import { followSuspects } from '../bully-report/follow-suspects.ts';
import { SuspectList } from '../bully-report/suspect-list.tsx';
import { ReportStep } from './report-step.tsx';

interface PlayerPickerProps {
  readonly chatHistory: ChatHistory;
  readonly player: Player;
  readonly chosenId: number | undefined;
  readonly onBack: () => void;
  readonly onPick: (subject: ReportSubject) => void;
}

export const PlayerPicker = (props: PlayerPickerProps) => {
  const [chosenId, setChosenId] = createSignal(() => props.chosenId);
  const suspects = followSuspects(props.chatHistory, () => props.player.details?.id);
  const shownSuspects = createMemo(() => {
    const known = suspects();
    const chosen = known.find(({ accountId }) => accountId === props.chosenId);
    return chosen ? [chosen, ...known.filter((suspect) => suspect !== chosen)] : known;
  });
  const findChosen = () => suspects().find(({ accountId }) => accountId === chosenId());
  const pick = (): void => {
    const suspect = findChosen();
    if (!suspect) return;
    const { accountId, name, roomId } = suspect;
    props.onPick({ kind: 'player', accountId, name, roomId, speechId: undefined });
  };
  return (
    <ReportStep
      name="players"
      heading="help.emergency.main.step.two.title"
      text="help.emergency.main.step.two.description"
      onBack={props.onBack}
      findProblem={() => (findChosen() ? undefined : 'guide.bully.request.usermissing')}
      onContinue={pick}
    >
      <SuspectList look="card" suspects={shownSuspects()} chosenId={chosenId()} onChoose={setChosenId} />
    </ReportStep>
  );
};
