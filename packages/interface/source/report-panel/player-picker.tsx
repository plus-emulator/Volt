import type { ChatHistory, Player, ReportSubject } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followSuspects } from '../bully-report/follow-suspects.ts';
import { SuspectList } from '../bully-report/suspect-list.tsx';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ReportStep } from './report-step.tsx';

interface PlayerPickerProps {
  readonly chatHistory: ChatHistory;
  readonly player: Player;
  readonly chosenId: number | undefined;
  readonly onBack: () => void;
  readonly onPick: (subject: ReportSubject) => void;
}

export const PlayerPicker = (props: PlayerPickerProps) => {
  const readText = useWindowTexts();
  const [chosenId, setChosenId] = createSignal(() => props.chosenId);
  const [isMissing, setIsMissing] = createSignal(false);
  const suspects = followSuspects(props.chatHistory, () => props.player.details?.id);
  const shownSuspects = createMemo(() => {
    const known = suspects();
    const chosen = known.find(({ accountId }) => accountId === props.chosenId);
    return chosen ? [chosen, ...known.filter((suspect) => suspect !== chosen)] : known;
  });
  const goOn = (): void => {
    const suspect = suspects().find(({ accountId }) => accountId === chosenId());
    if (!suspect) {
      setIsMissing(true);
      return;
    }
    const { accountId, name, roomId } = suspect;
    props.onPick({ kind: 'player', accountId, name, roomId, speechId: undefined });
  };
  return (
    <ReportStep
      name="players"
      heading="help.emergency.main.step.two.title"
      text="help.emergency.main.step.two.description"
      onBack={props.onBack}
      onContinue={goOn}
    >
      <SuspectList look="card" suspects={shownSuspects()} chosenId={chosenId()} onChoose={setChosenId} />
      <Show when={isMissing()}>
        <PlainAlert text={readText('guide.bully.request.usermissing')} onClose={() => setIsMissing(false)} />
      </Show>
    </ReportStep>
  );
};
