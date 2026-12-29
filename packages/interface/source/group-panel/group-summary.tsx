import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { countMembers } from '../count-members.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { GroupCard } from './group-card.tsx';
import { GroupFooter } from './group-footer.tsx';
import { GroupHeader } from './group-header.tsx';
import type { GroupPanelPage } from './group-panel-page.ts';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-summary.module.css';
import { JoinButton } from './join-button.tsx';

interface GroupSummaryProps extends GroupPanelProps {
  readonly onOpenPage: (page: GroupPanelPage) => void;
}

const describeMembers = ({ memberCount, requestCount }: GroupPanelProps['details']): string =>
  requestCount > 0 ? `${countMembers(memberCount)}, ${requestCount} pending` : countMembers(memberCount);

export const GroupSummary = (props: GroupSummaryProps) => {
  const openForum = (): void => {
    props.controls.forums.commands.open(props.details.id);
    props.controls.openGroup.close();
  };
  return (
    <div class={styles['summary']}>
      <GroupHeader details={props.details} loadBadgeImage={props.controls.loadBadgeImage}>
        <Show when={props.details.role === 'owner'}>
          <ArtButton
            icon="group-settings"
            title="Manage"
            label="Manage this group"
            onPress={() => props.onOpenPage('settings')}
          />
        </Show>
      </GroupHeader>
      <div class={styles['body']}>
        <Show when={props.details.description}>
          {(description) => <p class={styles['description']}>{description()}</p>}
        </Show>
        <div class={styles['actions']}>
          <Show when={props.details.roomId > 0}>
            <PushButton isMainAction onPress={() => props.onEnterRoom(props.details.roomId)}>
              Go to homeroom
            </PushButton>
          </Show>
          <Show when={props.details.canInvite}>
            <PushButton onPress={() => props.onOpenPage('invitation')}>Invite friends</PushButton>
          </Show>
          <JoinButton details={props.details} onJoin={props.controls.commands.join} />
        </div>
        <div class={styles['actions']}>
          <GroupCard
            icon="group-list-joined"
            title="Members"
            note={describeMembers(props.details)}
            onOpen={() => props.onOpenPage('members')}
          />
          <Show when={props.details.hasForum}>
            <GroupCard icon="group-list-forums" title="Forum" note="Discussions" onOpen={openForum} />
          </Show>
        </div>
        <GroupFooter {...props} />
      </div>
    </div>
  );
};
