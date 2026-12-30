import type { GroupDetails, GroupMember, GroupRole } from '@volt/world';
import { Show } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { GuildPicture } from './guild-picture.tsx';
import type { TextReader } from '../window-texts.tsx';
import styles from './member-browser.module.css';

interface MemberStandingProps {
  readonly member: GroupMember;
  readonly ownRole: GroupRole;
  readonly details: GroupDetails;
  readonly controls: GroupControls;
  readonly word: TextReader;
}

export const MemberStanding = (props: MemberStandingProps) => {
  const { members } = props.controls;
  const isOwner = () => props.ownRole === 'owner';
  const isAdministrator = () => props.member.role === 'administrator';
  const act = (command: (groupId: number, accountId: number) => void): void =>
    command(props.details.id, props.member.accountId);
  return (
    <span class={styles['since']} data-owner={props.member.role === 'owner' ? '' : undefined}>
      <Show when={props.member.role === 'owner'}>
        <GuildPicture
          paths={['guilds/icon_owner.png']}
          label={props.word('group.members.owner')}
          locate={props.controls.locateImage}
        />
      </Show>
      <Show when={props.member.role !== 'owner' && (isAdministrator() || isOwner())}>
        <GuildPicture
          paths={
            isAdministrator()
              ? ['guilds/icon_admin_over.png']
              : ['guilds/icon_admin_off.png', 'guilds/icon_admin_over.png']
          }
          label={isAdministrator() ? props.word('group.members.removerights') : props.word('group.members.giverights')}
          locate={props.controls.locateImage}
          onPress={isOwner() ? () => act(isAdministrator() ? members.demote : members.promote) : undefined}
        />
      </Show>
      {props.member.memberSince ? props.word('group.members.since', { date: props.member.memberSince }) : ''}
    </span>
  );
};
