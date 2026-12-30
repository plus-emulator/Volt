import { Show } from 'solid-js';
import { GroupCard } from './group-card.tsx';
import { GroupFooter } from './group-footer.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-summary.module.css';
import type { TextReader } from '../window-texts.tsx';

interface GroupOverviewProps extends GroupPanelProps {
  readonly word: TextReader;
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
          title={props.word('groups.detail.members')}
          note={props.word('groups.members', { count: props.details.memberCount })}
          isDisabled={false}
          onOpen={() => props.onOpenMembers()}
        />
        <GroupCard
          icon="group-list-forums"
          title={props.word('groups.detail.forum')}
          note={props.word('groups.detail.discussions')}
          isDisabled={!props.details.hasForum}
          onOpen={openForum}
        />
      </div>
      <Show when={canManage() && props.details.requestCount > 0}>
        <button class={styles['pending']} type="button" onClick={() => props.onOpenMembers()}>
          {props.word('groups.detail.pending', { count: props.details.requestCount })}
        </button>
      </Show>
      <GroupFooter {...props} word={props.word} />
    </div>
  );
};
