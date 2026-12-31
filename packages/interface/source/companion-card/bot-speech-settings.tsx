import { createEffect, Show } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { followSource } from '../follow-source.ts';
import { BotSpeechForm } from './bot-speech-form.tsx';

interface BotSpeechSettingsProps {
  readonly botId: number;
  readonly controls: CompanionControls;
  readonly onClose: () => void;
}

export const BotSpeechSettings = (props: BotSpeechSettingsProps) => {
  const { commands, companions } = props.controls;
  const latestSpeech = followSource(companions, ({ botSpeech }) => botSpeech);
  const speech = () => (latestSpeech()?.botId === props.botId ? latestSpeech() : undefined);
  createEffect(() => props.botId, commands.requestSpeech);
  return (
    <Show when={speech()}>
      {(shown) => (
        <BotSpeechForm
          speech={shown()}
          helpUrl={props.controls.botHelpUrl}
          onSave={commands.changeSpeech}
          onClose={props.onClose}
        />
      )}
    </Show>
  );
};
