import type { BotSpeech } from '@volt/world';
import { createSignal } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { NumberInput } from '../number-field/number-input.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import styles from './bot-bubble.module.css';

const FEWEST_SECONDS = 7;
const MOST_SECONDS = 86_400;
const LONGEST_SPEECH = 10_000;

interface BotSpeechFormProps {
  readonly speech: BotSpeech;
  readonly onSave: (speech: BotSpeech) => void;
  readonly onClose: () => void;
}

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
    <div class={styles['speech']}>
      <LabelledField title="Chat text source:">
        <LongTextField
          label="Chat text"
          hint="The bot will chat whole sentences, randomly re-combined from your input."
          text={draft().lines.join('\n')}
          longestText={LONGEST_SPEECH}
          onInput={(text) => change({ lines: text.split('\n') })}
        />
      </LabelledField>
      <CheckField
        title="Automatic chat:"
        isChecked={draft().isAutomatic}
        onChange={(isAutomatic) => change({ isAutomatic })}
      />
      <CheckField title="mix sentences" isChecked={draft().isMixed} onChange={(isMixed) => change({ isMixed })} />
      <div class={styles['delay']}>
        <span>Chat delay (seconds):</span>
        <NumberInput
          label="Chat delay (seconds)"
          value={draft().secondsBetweenLines}
          least={FEWEST_SECONDS}
          most={MOST_SECONDS}
          onChange={(secondsBetweenLines) => change({ secondsBetweenLines })}
        />
      </div>
      <div class={styles['buttons']}>
        <PushButton onPress={props.onClose}>Cancel</PushButton>
        <PushButton isMainAction onPress={save}>
          Save
        </PushButton>
      </div>
    </div>
  );
};
