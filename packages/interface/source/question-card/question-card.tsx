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
  const [answer, setAnswer] = createSignal(props.question.field?.text ?? '');
  let acceptedAnswer: string | undefined;
  const accept = (close: () => void): void => {
    acceptedAnswer = answer();
    close();
  };
  return (
    <DialogCard
      title={props.question.title}
      text={props.question.text}
      field={(close) =>
        props.question.field && (
          <TextField
            type={props.question.field.type}
            label={props.question.title}
            text={answer()}
            longestText={props.question.field.longestText}
            onInput={setAnswer}
            onEnter={() => accept(close)}
          />
        )
      }
      onClose={() => props.question.onAnswer(acceptedAnswer)}
    >
      {(close) => (
        <>
          <Show when={props.question.declineTitle}>
            <LinkButton onPress={close}>{props.question.declineTitle}</LinkButton>
          </Show>
          <PushButton onPress={() => accept(close)}>{props.question.acceptTitle}</PushButton>
        </>
      )}
    </DialogCard>
  );
};
