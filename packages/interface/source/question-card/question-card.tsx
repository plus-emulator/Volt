import { createSignal, Show } from 'solid-js';
import type { Question } from '../contributions.ts';
import { DialogCard } from '../dialog-card/dialog-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';

interface QuestionCardProps {
  readonly question: Question;
}

export const QuestionCard = (props: QuestionCardProps) => {
  const { acceptTitle, declineTitle, field, onAnswer, text, title } = props.question;
  const [answer, setAnswer] = createSignal(field?.text ?? '');
  return (
    <DialogCard
      title={title}
      text={text}
      field={
        field && (
          <TextField
            type={field.type}
            label={title}
            text={answer()}
            longestText={field.longestText}
            onInput={setAnswer}
            onEnter={() => onAnswer(answer())}
          />
        )
      }
      onClose={() => onAnswer(undefined)}
    >
      {(close) => (
        <>
          <Show when={declineTitle}>
            <PushButton onPress={close}>{declineTitle}</PushButton>
          </Show>
          <PushButton isMainAction onPress={() => onAnswer(answer())}>
            {acceptTitle}
          </PushButton>
        </>
      )}
    </DialogCard>
  );
};
