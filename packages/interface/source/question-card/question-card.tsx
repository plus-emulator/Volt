import { createSignal, Show } from 'solid-js';
import type { Question } from '../contributions.ts';
import { DialogCard } from '../dialog-card/dialog-card.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';

interface QuestionCardProps {
  readonly question: Question;
}

export const QuestionCard = (props: QuestionCardProps) => {
  const { acceptTitle, declineTitle, field, onAnswer, text, title } = props.question;
  const [answer, setAnswer] = createSignal(field?.text ?? '');
  let acceptedAnswer: string | undefined;
  const accept = (close: () => void): void => {
    acceptedAnswer = answer();
    close();
  };
  return (
    <DialogCard
      title={title}
      text={text}
      field={(close) =>
        field && (
          <TextField
            type={field.type}
            label={title}
            text={answer()}
            longestText={field.longestText}
            onInput={setAnswer}
            onEnter={() => accept(close)}
          />
        )
      }
      onClose={() => onAnswer(acceptedAnswer)}
    >
      {(close) => (
        <>
          <Show when={declineTitle}>
            <LinkButton onPress={close}>{declineTitle}</LinkButton>
          </Show>
          <PushButton onPress={() => accept(close)}>{acceptTitle}</PushButton>
        </>
      )}
    </DialogCard>
  );
};
