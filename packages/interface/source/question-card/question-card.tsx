import { createSignal, Show } from 'solid-js';
import type { Question } from '../contributions.ts';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWording } from '../window-texts.tsx';
import { TextField } from '../text-field/text-field.tsx';

interface QuestionCardProps {
  readonly question: Question;
}

export const QuestionCard = (props: QuestionCardProps) => {
  const [answer, setAnswer] = createSignal(props.question.field?.text ?? '');
  const write = useWording();
  let acceptedAnswer: string | undefined;
  const accept = (close: () => void): void => {
    acceptedAnswer = answer();
    close();
  };
  return (
    <ModalCard
      frame={props.question.frame}
      title={write(props.question.title)}
      text={write(props.question.text)}
      field={(close) =>
        props.question.field && (
          <TextField
            type={props.question.field.type}
            label={write(props.question.title)}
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
            {(declineTitle) => <LinkButton onPress={close}>{write(declineTitle())}</LinkButton>}
          </Show>
          <PushButton onPress={() => accept(close)}>{write(props.question.acceptTitle)}</PushButton>
        </>
      )}
    </ModalCard>
  );
};
