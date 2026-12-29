import type { Avatar } from '@volt/world';
import type { CompanionControls } from '../companion-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { CompanionTask } from './companion-task.ts';

interface BotCommandListProps {
  readonly bot: Avatar;
  readonly controls: CompanionControls;
  readonly onStart: (task: CompanionTask) => void;
}

export const BotCommandList = (props: BotCommandListProps) => {
  const { commands } = props.controls;
  return (
    <>
      <PushButton onPress={() => commands.dressLikePlayer(props.bot.accountId)}>Copy my looks</PushButton>
      <PushButton onPress={() => props.onStart('speech')}>Setup speech</PushButton>
      <PushButton onPress={() => commands.toggleWalking(props.bot.accountId)}>Relax or walk</PushButton>
      <PushButton onPress={() => commands.toggleDance(props.bot.accountId)}>
        {props.bot.danceNumber > 0 ? 'Stop Dancing' : 'Dance'}
      </PushButton>
      <PushButton onPress={() => props.onStart('name')}>Change name</PushButton>
    </>
  );
};
