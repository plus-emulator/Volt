import type { Avatar } from '@volt/world';
import { Match, Switch } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import type { RoomView } from '../room-view.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { BotBubble } from './bot-bubble.tsx';
import { BotNameForm } from './bot-name-form.tsx';
import { BotSpeechSettings } from './bot-speech-settings.tsx';
import type { CompanionTask } from './companion-task.ts';

interface BotTaskProps {
  readonly bot: Avatar;
  readonly task: CompanionTask | undefined;
  readonly controls: CompanionControls;
  readonly followAvatar: RoomView['followAvatar'];
  readonly onClose: () => void;
}

export const BotTask = (props: BotTaskProps) => {
  const readText = useWindowTexts();
  return (
    <Switch>
      <Match when={props.task === 'name'}>
        <BotBubble
          bot={props.bot}
          title={readText('bot.skill.name.configuration.title')}
          followAvatar={props.followAvatar}
          onClose={props.onClose}
        >
          <BotNameForm
            name={props.bot.name}
            onRename={(name) => props.controls.commands.rename(props.bot.accountId, name)}
            onClose={props.onClose}
          />
        </BotBubble>
      </Match>
      <Match when={props.task === 'speech'}>
        <BotBubble
          bot={props.bot}
          title={readText('bot.skill.chatter.configuration.title')}
          followAvatar={props.followAvatar}
          onClose={props.onClose}
        >
          <BotSpeechSettings botId={props.bot.accountId} controls={props.controls} onClose={props.onClose} />
        </BotBubble>
      </Match>
    </Switch>
  );
};
