import type { GroupDetails, GroupMember, GroupRole } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { GuildPicture } from './guild-picture.tsx';
import type { GroupWord } from '../group-words/group-words.ts';
import { MemberStanding } from './member-standing.tsx';

interface MemberActionsProps {
  readonly member: GroupMember;
  readonly ownRole: GroupRole;
  readonly details: GroupDetails;
  readonly controls: GroupControls;
  readonly word: GroupWord;
}

const CLOSE_PICTURES = ['guilds/icon_close_off.png', 'guilds/icon_close_over.png', 'guilds/icon_close_down.png'];

export const MemberActions = (props: MemberActionsProps) => {
  const { members } = props.controls;
  const isOwner = () => props.ownRole === 'owner';
  const canManage = () => isOwner() || props.ownRole === 'administrator';
  const canRemove = () =>
    (props.member.role === 'member' && canManage()) || (props.member.role === 'administrator' && isOwner());
  const act = (command: (groupId: number, accountId: number) => void): void =>
    command(props.details.id, props.member.accountId);
  return (
    <Switch>
      <Match when={props.member.role === 'requested'}>
        <LinkButton onPress={() => act(members.accept)}>
          {props.word('group.members.accept', 'Accept membership')}
        </LinkButton>
        <GuildPicture
          paths={CLOSE_PICTURES}
          label={props.word('group.members.reject', 'Reject membership')}
          locate={props.controls.locateImage}
          onPress={() => act(members.decline)}
        />
      </Match>
      <Match when={props.member.role === 'invited'}>
        <LinkButton onPress={() => members.cancelInvitation(props.details.id, props.member.invitationId)}>
          Take back
        </LinkButton>
      </Match>
      <Match when={true}>
        <MemberStanding {...props} />
        <Show when={canRemove()}>
          <GuildPicture
            paths={CLOSE_PICTURES}
            label={props.word('group.members.kick', 'Remove from Group.')}
            locate={props.controls.locateImage}
            onPress={() => act(members.askRemoval)}
          />
        </Show>
      </Match>
    </Switch>
  );
};
