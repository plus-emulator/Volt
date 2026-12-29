import type { Avatar } from '@volt/world';
import { createSignal, type Element as SolidElement, Match, Switch } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { BotNameForm } from './bot-name-form.tsx';
import { BotSpeechSettings } from './bot-speech-settings.tsx';

interface BotCommandsProps {
  readonly bot: Avatar;
  readonly controls: CompanionControls;
  readonly children: SolidElement;
}

export const BotCommands = (props: BotCommandsProps) => {
  const { commands } = props.controls;
  const [openForm, setOpenForm] = createSignal<'name' | 'speech' | undefined>();
  const close = (): void => {
    setOpenForm(undefined);
  };
  return (
    <Switch
      fallback={
        <>
          <PushButton onPress={() => commands.dressLikePlayer(props.bot.accountId)}>Wear my clothes</PushButton>
          <PushButton onPress={() => setOpenForm('speech')}>Speech</PushButton>
          <PushButton onPress={() => commands.toggleWalking(props.bot.accountId)}>Relax or walk</PushButton>
          <PushButton onPress={() => commands.toggleDance(props.bot.accountId)}>
            {props.bot.danceNumber > 0 ? 'Stop dancing' : 'Dance'}
          </PushButton>
          <PushButton onPress={() => setOpenForm('name')}>Rename</PushButton>
          {props.children}
        </>
      }
    >
      <Match when={openForm() === 'name'}>
        <BotNameForm
          name={props.bot.name}
          onRename={(name) => commands.rename(props.bot.accountId, name)}
          onClose={close}
        />
      </Match>
      <Match when={openForm() === 'speech'}>
        <BotSpeechSettings botId={props.bot.accountId} controls={props.controls} onClose={close} />
      </Match>
    </Switch>
  );
};
