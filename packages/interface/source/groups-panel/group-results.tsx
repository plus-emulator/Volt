import type { GroupPage } from '@volt/world';
import { For, Show } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { GroupRow } from './group-row.tsx';
import styles from './groups-panel.module.css';
import { InvitationPolicyField } from './invitation-policy-field.tsx';

interface GroupResultsProps {
  readonly page: GroupPage;
  readonly controls: GroupControls;
}

export const GroupResults = (props: GroupResultsProps) => (
  <>
    <ul class={styles['rows']}>
      <For each={props.page.groups} fallback={<li>No groups found.</li>}>
        {(group) => <GroupRow group={group} controls={props.controls} />}
      </For>
    </ul>
    <PageTurner
      pageNumber={props.page.pageNumber}
      pageCount={props.page.pageCount}
      onTurn={(pageNumber) => props.controls.commands.search({ ...props.page, pageNumber })}
    />
    <Show when={props.page.list === 'invitations'}>
      <Show when={props.page.groups.length > 0}>
        <div class={styles['buttons']}>
          <PushButton onPress={props.controls.members.declineAllInvitations}>Decline all</PushButton>
        </div>
      </Show>
      <InvitationPolicyField controls={props.controls} />
    </Show>
  </>
);
