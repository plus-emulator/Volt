import { Show } from 'solid-js';
import { countMembers } from '../count-members.ts';
import { GroupCard } from './group-card.tsx';
import { GroupFooter } from './group-footer.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-summary.module.css';
import type { GroupWord } from '../group-words/group-words.ts';

interface GroupOverviewProps extends GroupPanelProps {
  readonly word: GroupWord;
  readonly onOpenMembers: () => void;
}

export const GroupOverview = (props: GroupOverviewProps) => {
  const canManage = () => props.details.role === 'owner' || props.details.role === 'administrator';
  const openForum = (): void => {
    props.controls.forums.commands.open(props.details.id);
    props.controls.openGroup.close();
  };
  return (
    <div class={styles['overview']}>
      <div class={styles['cards']}>
        <GroupCard
          icon="group-list-joined"
          title="Members"
          note={countMembers(props.details.memberCount)}
          onOpen={() => props.onOpenMembers()}
        />
        <Show when={props.details.hasForum}>
          <GroupCard icon="group-list-forums" title="Forum" note="Discussions" onOpen={openForum} />
        </Show>
      </div>
      <Show when={canManage() && props.details.requestCount > 0}>
        <button class={styles['pending']} type="button" onClick={() => props.onOpenMembers()}>
          {props.word('group.pendingmembercount', 'Pending: %amount%', { amount: String(props.details.requestCount) })}
        </button>
      </Show>
      <GroupFooter {...props} word={props.word} />
    </div>
  );
};
