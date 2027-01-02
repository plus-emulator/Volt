import { createSignal, For, Show } from 'solid-js';
import type { Question } from '../contributions.ts';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWording } from '../window-texts.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './question-card.module.css';

interface QuestionCardProps {
  readonly question: Question;
}

const QuestionLinks = (props: { readonly links: NonNullable<Question['links']> }) => (
  <p class={styles['links']}>
    <For each={props.links}>
      {({ address, title }) => (
        <a href={address} target="_blank" rel="noreferrer">
          {title}
        </a>
      )}
    </For>
  </p>
);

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
      field={(close) => (
        <>
          <Show when={props.question.links}>{(links) => <QuestionLinks links={links()} />}</Show>
          <Show when={props.question.field}>
            {(field) => (
              <TextField
                type={field().type}
                label={write(props.question.title)}
                text={answer()}
                longestText={field().longestText}
                onInput={setAnswer}
                onEnter={() => accept(close)}
              />
            )}
          </Show>
        </>
      )}
      onClose={() => props.question.onAnswer(acceptedAnswer)}
    >
      {(close) => (
        <>
          <Show when={props.question.declineTitle}>
            {(declineTitle) => <LinkButton onPress={close}>{write(declineTitle())}</LinkButton>}
          </Show>
          <PushButton hasFirstFocus={props.question.links !== undefined} onPress={() => accept(close)}>
            {write(props.question.acceptTitle)}
          </PushButton>
        </>
      )}
    </ModalCard>
  );
};
