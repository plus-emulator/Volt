import { createSignal } from 'solid-js';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './change-name.module.css';
import type { NameQuestion } from './create-name-question.ts';
import { NameAnswer } from './name-answer.tsx';

interface NameChoiceProps {
  readonly question: NameQuestion;
  readonly onClose: () => void;
}

const SHORTEST_NAME = 3;
const LONGEST_NAME = 15;

export const NameChoice = (props: NameChoiceProps) => {
  const readText = useWindowTexts();
  const etchedField = useEtchedField();
  const [draft, setDraft] = createSignal('');
  const check = (): void => props.question.check(draft());
  const canPick = (): boolean => {
    const answer = props.question.answer();
    const isRefused = answer?.name === draft() && answer.verdict !== 'free';
    return draft().length >= SHORTEST_NAME && !props.question.isChecking() && !isRefused;
  };
  const takeSuggestion = (name: string): void => {
    props.question.forget();
    setDraft(name);
  };
  return (
    <div class={styles['choice']}>
      <p>{readText('tutorial.name_change.info.select')}</p>
      <div class={[styles['search'], etchedField]}>
        <TextField
          type="text"
          label={readText('help.tutorial.name.input')}
          hint=""
          text={draft()}
          longestText={LONGEST_NAME}
          isDisabled={props.question.isChecking()}
          onInput={setDraft}
          onEnter={check}
        />
        <PushButton isDisabled={props.question.isChecking()} onPress={check}>
          {readText('tutorial.name_change.check')}
        </PushButton>
      </div>
      <NameAnswer question={props.question} onTakeSuggestion={takeSuggestion} />
      <footer class={styles['choices']}>
        <PushButton isDisabled={!canPick()} onPress={() => props.question.pick(draft())}>
          {readText('tutorial.name_change.pick')}
        </PushButton>
        <PushButton onPress={props.onClose}>{readText('generic.cancel')}</PushButton>
      </footer>
    </div>
  );
};
