import { Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { createRemoval } from '../group-membership/create-removal.ts';

interface RemovalQuestionProps {
  readonly name: string;
  readonly question: ReturnType<typeof createRemoval>;
}

const KICK_WORDS = {
  title: 'group.kickconfirm.title',
  withFurniture: 'group.kickconfirm.desc',
  withoutFurniture: 'group.kickconfirm_nofurni.desc',
} as const;
const BLOCK_WORDS = {
  title: 'group.blockconfirm.title',
  withFurniture: 'group.blockconfirm.desc',
  withoutFurniture: 'group.blockconfirm_nofurni.desc',
} as const;

export const RemovalQuestion = (props: RemovalQuestionProps) => {
  const readText = useWindowTexts();
  const words = () => (props.question.isBlocking() ? BLOCK_WORDS : KICK_WORDS);
  const describe = (amount: number): string =>
    amount > 0
      ? readText(words().withFurniture, { user: props.name, amount })
      : readText(words().withoutFurniture, { user: props.name });
  return (
    <Show when={props.question.removal()}>
      {(asked) => (
        <ConfirmationCard
          question={readText(words().title)}
          consequence={describe(asked().furnitureCount)}
          confirmTitle={readText('generic.ok')}
          onConfirm={props.question.confirm}
          onClose={props.question.close}
        />
      )}
    </Show>
  );
};
