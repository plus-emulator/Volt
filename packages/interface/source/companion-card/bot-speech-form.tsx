import type { BotSpeech } from '@volt/world';
import { createSignal } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './bot-speech-form.module.css';
import { ChoiceBox } from './choice-box.tsx';

const FEWEST_SECONDS = 7;

interface BotSpeechFormProps {
  readonly speech: BotSpeech;
  readonly onSave: (speech: BotSpeech) => void;
  readonly onClose: () => void;
}

const readSeconds = (text: string): number => Math.max(FEWEST_SECONDS, Math.trunc(Number(text)));

export const BotSpeechForm = (props: BotSpeechFormProps) => {
  const [draft, setDraft] = createSignal<BotSpeech>(() => props.speech);
  const change = (changed: Partial<BotSpeech>): void => {
    setDraft((speech) => ({ ...speech, ...changed }));
  };
  const save = (): void => {
    props.onSave(draft());
    props.onClose();
  };
  return (
    <>
      <div class={styles['form']}>
        <textarea
          class={styles['lines']}
          rows="4"
          aria-label="Lines the bot says"
          placeholder="One line per sentence"
          value={draft().lines.join('\n')}
          onInput={({ currentTarget }) => change({ lines: currentTarget.value.split('\n') })}
        />
        <ChoiceBox isChosen={draft().isAutomatic} onChange={(isAutomatic) => change({ isAutomatic })}>
          Speak without being asked
        </ChoiceBox>
        <ChoiceBox isChosen={draft().isMixed} onChange={(isMixed) => change({ isMixed })}>
          Mix the lines
        </ChoiceBox>
        <label class={styles['pause']}>
          <input
            class={styles['seconds']}
            type="number"
            min={FEWEST_SECONDS}
            value={draft().secondsBetweenLines}
            onChange={({ currentTarget }) => change({ secondsBetweenLines: readSeconds(currentTarget.value) })}
          />
          seconds between lines
        </label>
      </div>
      <PushButton onPress={save}>Save</PushButton>
      <PushButton onPress={props.onClose}>Back</PushButton>
    </>
  );
};
