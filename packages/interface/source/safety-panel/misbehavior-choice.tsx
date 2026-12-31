import type { ChatHistory, Player } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followSuspects } from '../bully-report/follow-suspects.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { HelpChoice } from './help-choice.tsx';

interface MisbehaviorChoiceProps {
  readonly chatHistory: ChatHistory;
  readonly player: Player;
  readonly onPick: () => void;
}

export const MisbehaviorChoice = (props: MisbehaviorChoiceProps) => {
  const readText = useWindowTexts();
  const suspects = followSuspects(props.chatHistory, () => props.player.details?.id);
  const [isSilent, setIsSilent] = createSignal(false);
  const pick = (): void => {
    if (suspects().length === 0) setIsSilent(true);
    else props.onPick();
  };
  return (
    <>
      <HelpChoice onPress={pick}>{readText('help.main.bully.subtitle')}</HelpChoice>
      <Show when={isSilent()}>
        <PlainAlert text={readText('help.cfh.error.nochathistory')} onClose={() => setIsSilent(false)} />
      </Show>
    </>
  );
};
