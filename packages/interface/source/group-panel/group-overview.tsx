import type { MemberFilter } from '@volt/world';
import { Show } from 'solid-js';
import { canManageMembers } from './find-member-task.ts';
import { GroupCard } from './group-card.tsx';
import { GroupDeparture } from '../group-membership/group-departure.tsx';
import type { OpenGroupProps } from './open-group-props.ts';
import { MembershipLine } from './membership-line.tsx';
import styles from './group-summary.module.css';
import { useWindowTexts } from '../window-texts.tsx';

interface GroupOverviewProps extends OpenGroupProps {
  readonly onOpenMembers: (filter: MemberFilter) => void;
}

export const GroupOverview = (props: GroupOverviewProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['overview']}>
      <div class={styles['cards']}>
        <GroupCard
          icon="group-list-joined"
          title={readText('groups.detail.members')}
          note={readText('groups.members', { count: props.details.memberCount })}
          isDisabled={false}
          onOpen={() => props.onOpenMembers('everyone')}
        />
        <GroupCard
          icon="group-list-forums"
          title={readText('groups.detail.forum')}
          note={readText('groups.detail.discussions')}
          isDisabled={!props.details.hasForum}
          onOpen={() => props.controls.groups.forums.forumWindow.open(props.details.id)}
        />
      </div>
      <Show when={canManageMembers(props.details.role) && props.details.requestCount > 0}>
        <button class={styles['pending']} type="button" onClick={() => props.onOpenMembers('requested')}>
          {readText('groups.detail.pending', { count: props.details.requestCount })}
        </button>
      </Show>
      <footer class={styles['footer']}>
        <GroupDeparture details={props.details} controls={props.controls.groups} player={props.controls.player}>
          {(depart) => <MembershipLine details={props.details} onDepart={depart} />}
        </GroupDeparture>
      </footer>
    </div>
  );
};
