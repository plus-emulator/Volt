import type { GroupPage } from '@volt/world';
import { For, Show } from 'solid-js';
import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import type { GroupControls } from '../group-controls.ts';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { GroupRow } from './group-row.tsx';
import styles from './groups-panel.module.css';
import { InvitationPolicyField } from './invitation-policy-field.tsx';

interface GroupResultsProps {
  readonly page: GroupPage;
  readonly controls: GroupControls;
  readonly onEnterRoom: (roomId: number) => void;
  readonly onTurn: (pageNumber: number) => void;
}

export const GroupResults = (props: GroupResultsProps) => (
  <>
    <ul class={styles['rows']}>
      <For each={props.page.groups} fallback={<li>No groups found.</li>}>
        {(group) => <GroupRow group={group} controls={props.controls} onEnterRoom={props.onEnterRoom} />}
      </For>
    </ul>
    <PageTurner pageNumber={props.page.pageNumber} pageCount={props.page.pageCount} onTurn={props.onTurn} />
    <Show when={props.page.list === 'invitations'}>
      <Show when={props.page.groups.length > 0}>
        <div class={styles['buttons']}>
          <ConfirmedButton
            title="Reject all"
            question="Reject all group invitations?"
            consequence="These groups must invite you again before you can accept."
            onConfirm={props.controls.members.declineAllInvitations}
          />
        </div>
      </Show>
      <InvitationPolicyField controls={props.controls} />
    </Show>
  </>
);
