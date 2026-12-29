import type { Avatar } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { BotNameForm } from './bot-name-form.tsx';
import { BotSpeechSettings } from './bot-speech-settings.tsx';
import styles from './companion-card.module.css';
import type { CompanionTask } from './companion-task.ts';

interface BotTaskProps {
  readonly bot: Avatar;
  readonly task: CompanionTask | undefined;
  readonly controls: CompanionControls;
  readonly onClose: () => void;
}

export const BotTask = (props: BotTaskProps) => (
  <Show when={props.task}>
    <div class={styles['task']}>
      <Switch>
        <Match when={props.task === 'name'}>
          <BotNameForm
            name={props.bot.name}
            onRename={(name) => props.controls.commands.rename(props.bot.accountId, name)}
            onClose={props.onClose}
          />
        </Match>
        <Match when={props.task === 'speech'}>
          <BotSpeechSettings botId={props.bot.accountId} controls={props.controls} onClose={props.onClose} />
        </Match>
      </Switch>
    </div>
  </Show>
);
