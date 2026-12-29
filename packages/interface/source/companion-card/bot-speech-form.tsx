import type { BotSpeech } from '@volt/world';
import { createSignal } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';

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
    <>
      <LabelledField title="Chat text, one line per sentence">
        <LongTextField
          label="Chat text"
          text={draft().lines.join('\n')}
          longestText={LONGEST_SPEECH}
          onInput={(text) => change({ lines: text.split('\n') })}
        />
      </LabelledField>
      <CheckField
        title="Automatic chat"
        isChecked={draft().isAutomatic}
        onChange={(isAutomatic) => change({ isAutomatic })}
      />
      <CheckField title="Mix sentences" isChecked={draft().isMixed} onChange={(isMixed) => change({ isMixed })} />
      <NumberField
        title="Chat delay (seconds)"
        value={draft().secondsBetweenLines}
        least={FEWEST_SECONDS}
        most={MOST_SECONDS}
        onChange={(secondsBetweenLines) => change({ secondsBetweenLines })}
      />
      <PushButton onPress={save}>Save</PushButton>
      <PushButton onPress={props.onClose}>Back</PushButton>
    </>
  );
};
