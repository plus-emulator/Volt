import type { Avatar } from '@volt/world';
import type { CompanionControls } from '../companion-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { CompanionTask } from './companion-task.ts';

interface BotCommandListProps {
  readonly bot: Avatar;
  readonly controls: CompanionControls;
  readonly onStart: (task: CompanionTask) => void;
}

export const BotCommandList = (props: BotCommandListProps) => {
  const { commands } = props.controls;
  const readText = useWindowTexts();
  return (
    <>
      <PushButton onPress={() => commands.dressLikePlayer(props.bot.accountId)}>
        {readText('avatar.widget.dress_up')}
      </PushButton>
      <PushButton onPress={() => props.onStart('speech')}>{readText('avatar.widget.setup_chat')}</PushButton>
      <PushButton onPress={() => commands.toggleWalking(props.bot.accountId)}>
        {readText('avatar.widget.random_walk')}
      </PushButton>
      <PushButton onPress={() => commands.toggleDance(props.bot.accountId)}>
        {readText(props.bot.danceNumber > 0 ? 'widget.memenu.dance.stop' : 'avatar.widget.dance')}
      </PushButton>
      <PushButton onPress={() => props.onStart('name')}>{readText('avatar.widget.change_bot_name')}</PushButton>
    </>
  );
};
