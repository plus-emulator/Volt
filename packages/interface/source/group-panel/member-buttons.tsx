import type { GroupDetails, GroupMember } from '@volt/world';
import { Show } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import type { TextReader } from '../window-texts.tsx';
import { canDismissMember, findMemberTask } from './find-member-task.ts';
import { GuildPicture } from './guild-picture.tsx';
import { MemberStanding } from './member-standing.tsx';

interface MemberActionsProps {
  readonly member: GroupMember;
  readonly details: GroupDetails;
  readonly controls: GroupControls;
  readonly word: TextReader;
}

const CLOSE_PICTURES = ['guilds/icon_close_off.png', 'guilds/icon_close_over.png', 'guilds/icon_close_down.png'];

export const MemberActions = (props: MemberActionsProps) => {
  const { members } = props.controls;
  const task = () => findMemberTask(props.details.role, props.member.role);
  const act = (): void => {
    const { accountId } = props.member;
    if (task() === 'accept') members.accept(props.details.id, accountId);
    else if (task() === 'promote') members.promote(props.details.id, accountId);
    else members.demote(props.details.id, accountId);
  };
  const dismissKey = (): WindowTextKey => {
    if (props.member.role === 'invited') return 'groups.invitation.cancel';
    return props.member.role === 'requested' ? 'group.members.reject' : 'group.members.kick';
  };
  const dismiss = (): void => {
    const { accountId, invitationId, role } = props.member;
    if (role === 'invited') members.cancelInvitation(props.details.id, invitationId);
    else if (role === 'requested') members.decline(props.details.id, accountId);
    else members.askRemoval(props.details.id, accountId);
  };
  return (
    <>
      <MemberStanding
        member={props.member}
        task={task()}
        word={props.word}
        locate={props.controls.locateImage}
        onAct={act}
      />
      <Show when={canDismissMember(props.details.role, props.member.role)}>
        <GuildPicture
          paths={CLOSE_PICTURES}
          label={props.word(dismissKey())}
          locate={props.controls.locateImage}
          onPress={dismiss}
        />
      </Show>
    </>
  );
};
