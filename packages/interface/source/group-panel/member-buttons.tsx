import type { GroupMember } from '@volt/world';
import { Show } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { canBlockMember, canDismissMember, findMemberTask, type MemberTask } from './find-member-task.ts';
import type { OpenGroupProps } from './group-panel-props.ts';
import { GuildPicture } from './guild-picture.tsx';
import { MemberStanding } from './member-standing.tsx';

interface MemberActionsProps extends OpenGroupProps {
  readonly member: GroupMember;
  readonly onAskRemoval: (isBlocking: boolean) => void;
}

type MemberCommand = GroupControls['members']['accept'];

const CLOSE_PICTURES = ['guilds/icon_close_off.png', 'guilds/icon_close_over.png', 'guilds/icon_close_down.png'];

const TASK_COMMANDS: Readonly<Record<MemberTask, (members: GroupControls['members']) => MemberCommand>> = {
  accept: ({ accept }) => accept,
  promote: ({ promote }) => promote,
  demote: ({ demote }) => demote,
  unblock: ({ unblock }) => unblock,
};

export const MemberActions = (props: MemberActionsProps) => {
  const readText = useWindowTexts();
  const { hasBlocking, members } = props.controls.groups;
  const task = () => findMemberTask(props.details.role, props.member.role);
  const act = (): void => {
    const wanted = task();
    if (wanted) TASK_COMMANDS[wanted](members)(props.details.id, props.member.accountId);
  };
  const dismissKey = (): WindowTextKey => {
    if (props.member.role === 'invited') return 'groups.invitation.cancel';
    return props.member.role === 'requested' ? 'group.members.reject' : 'group.members.kick';
  };
  const dismiss = (): void => {
    const { accountId, invitationId, role } = props.member;
    if (role === 'invited') members.cancelInvitation(props.details.id, invitationId);
    else if (role === 'requested') members.decline(props.details.id, accountId);
    else props.onAskRemoval(false);
  };
  return (
    <>
      <MemberStanding member={props.member} task={task()} locate={props.controls.locateImage} onAct={act} />
      <Show when={hasBlocking && canBlockMember(props.details.role, props.member.role)}>
        <GuildPicture
          paths={CLOSE_PICTURES}
          label={readText('group.members.block')}
          locate={props.controls.locateImage}
          onPress={() => props.onAskRemoval(true)}
        />
      </Show>
      <Show when={canDismissMember(props.details.role, props.member.role)}>
        <GuildPicture
          paths={CLOSE_PICTURES}
          label={readText(dismissKey())}
          locate={props.controls.locateImage}
          onPress={dismiss}
        />
      </Show>
    </>
  );
};
