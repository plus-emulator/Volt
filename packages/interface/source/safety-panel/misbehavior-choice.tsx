import type { ChatHistory, Player } from '@volt/world';
import { createSignal, Show } from 'solid-js';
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
  const [isSilent, setIsSilent] = createSignal(false);
  const pick = (): void => {
    const ownId = props.player.details?.id;
    const hasSuspects = props.chatHistory.speeches.some(
      ({ speaker: { accountId, kind } }) => kind === 'player' && accountId !== ownId,
    );
    if (hasSuspects) props.onPick();
    else setIsSilent(true);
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
