import { createSignal, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import styles from './group-footer.module.css';
import type { GroupPanelProps } from './group-panel-props.ts';
import { MembershipLine } from './membership-line.tsx';
import { RemovalCard } from './removal-card.tsx';
import type { GroupWord } from '../group-words/group-words.ts';

interface GroupFooterProps extends GroupPanelProps {
  readonly word: GroupWord;
}

export const GroupFooter = (props: GroupFooterProps) => {
  const { commands, members, openGroup } = props.controls;
  const [isDeleting, setIsDeleting] = createSignal(false);
  const ownId = followSource(props.player, ({ details }) => details?.id ?? 0);
  const removal = followSource(openGroup, (source) => source.removal);
  const leaving = () => (removal()?.accountId === ownId() ? removal() : undefined);
  return (
    <footer class={styles['footer']}>
      <MembershipLine
        details={props.details}
        word={props.word}
        onLeave={() => members.askRemoval(props.details.id, ownId())}
        onDelete={() => setIsDeleting(true)}
      />
      <Show when={isDeleting()}>
        <ConfirmationCard
          question="Delete this Group?"
          consequence={`This deletes ${props.details.name} for good. Everyone leaves its homeroom for a moment.`}
          confirmTitle="Delete Group"
          onConfirm={() => commands.delete(props.details.id)}
          onClose={() => setIsDeleting(false)}
        />
      </Show>
      <Show when={leaving()}>
        {(asked) => (
          <RemovalCard
            question={`Are you sure you want to leave ${props.details.name}?`}
            confirmTitle="Leave Group"
            removal={asked()}
            onClose={openGroup.forgetRemoval}
            onConfirm={() => members.remove(props.details.id, ownId())}
          />
        )}
      </Show>
    </footer>
  );
};
