import type { GroupMember } from '@volt/world';
import { Show } from 'solid-js';
import { LinkButton } from '../link-button/link-button.tsx';
import type { TextReader } from '../window-texts.tsx';
import type { MemberTask } from './find-member-task.ts';
import { GuildPicture } from './guild-picture.tsx';
import styles from './member-browser.module.css';

interface MemberStandingProps {
  readonly member: GroupMember;
  readonly task: MemberTask | undefined;
  readonly word: TextReader;
  readonly locate: (path: string) => string;
  readonly onAct: () => void;
}

const ADMINISTRATOR_STAR = 'guilds/icon_admin_off.png';
const MEMBER_STAR = 'guilds/icon_admin_over.png';

export const MemberStanding = (props: MemberStandingProps) => {
  const pictures = (): readonly string[] => {
    if (props.member.role === 'owner') return ['guilds/icon_owner.png'];
    if (props.task === 'promote') return [MEMBER_STAR, ADMINISTRATOR_STAR];
    if (props.task === 'demote') return [ADMINISTRATOR_STAR, MEMBER_STAR];
    return props.member.role === 'administrator' ? [ADMINISTRATOR_STAR] : [];
  };
  const since = (): string => {
    const { memberSince: date, role } = props.member;
    if (!date) return '';
    return props.word(role === 'invited' ? 'groups.invitation.since' : 'group.members.since', { date });
  };
  const taskTitle = (task: MemberTask): string => {
    if (task === 'accept') return props.word('group.members.accept');
    return props.word(task === 'promote' ? 'group.members.giverights' : 'group.members.removerights');
  };
  return (
    <span class={styles['standing']} data-role={props.member.role}>
      <Show when={pictures().length > 0}>
        <GuildPicture
          paths={pictures()}
          label={props.member.role === 'owner' ? props.word('group.members.owner') : ''}
          locate={props.locate}
        />
      </Show>
      <Show when={props.task} fallback={<span class={styles['since']}>{since()}</span>}>
        {(task) => <LinkButton onPress={props.onAct}>{taskTitle(task())}</LinkButton>}
      </Show>
    </span>
  );
};
