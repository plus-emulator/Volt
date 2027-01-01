import type { BotSpeech } from '@volt/world';
import { createSignal } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { NumberInput } from '../number-field/number-input.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './bot-bubble.module.css';
import { BotHelpLink } from './bot-help-link.tsx';
import { BubbleButtons } from './bubble-buttons.tsx';

const FEWEST_SECONDS = 7;
const MOST_SECONDS = 86_400;
const LONGEST_SPEECH = 1000;

interface BotSpeechFormProps {
  readonly speech: BotSpeech;
  readonly helpUrl: string | undefined;
  readonly onSave: (speech: BotSpeech) => void;
  readonly onClose: () => void;
}

export const BotSpeechForm = (props: BotSpeechFormProps) => {
  const readText = useWindowTexts();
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
      <LabelledField title={readText('bot.skill.chatter.configuration.chat.text')}>
        <LongTextField
          label={readText('bot.skill.chatter.configuration.chat.text')}
          hint={readText('bot.skill.chatter.configuration.text.placeholder')}
          text={draft().lines.join('\n')}
          longestText={LONGEST_SPEECH}
          onInput={(text) => change({ lines: text.split('\n') })}
        />
      </LabelledField>
      <CheckField
        title={readText('bot.skill.chatter.configuration.automatic.chat')}
        isChecked={draft().isAutomatic}
        onChange={(isAutomatic) => change({ isAutomatic })}
      />
      <CheckField
        title={readText('bot.skill.chatter.configuration.markov')}
        isChecked={draft().isMixed}
        onChange={(isMixed) => change({ isMixed })}
      />
      <div class={styles['delay']}>
        <span>{readText('bot.skill.chatter.configuration.chat.delay')}</span>
        <NumberInput
          label={readText('bot.skill.chatter.configuration.chat.delay')}
          value={draft().secondsBetweenLines}
          least={FEWEST_SECONDS}
          most={MOST_SECONDS}
          onChange={(secondsBetweenLines) => change({ secondsBetweenLines })}
        />
      </div>
      <BotHelpLink address={props.helpUrl} />
      <BubbleButtons onCancel={props.onClose} onSave={save} />
    </div>
  );
};
