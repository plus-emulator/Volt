import type { GroupAccess, GroupRole } from '@volt/world';
import { Show } from 'solid-js';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import { describeDate } from '../describe-time.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-panel.module.css';
import { MembershipButtons } from './membership-buttons.tsx';

const ACCESS_TEXTS: Readonly<Record<GroupAccess, string>> = {
  open: 'Everyone can join.',
  request: 'New members need permission.',
  closed: 'New members need an invitation.',
};

const ROLE_TEXTS: Readonly<Record<GroupRole, string>> = {
  none: 'You are not a member.',
  requested: 'You asked to join.',
  invited: 'You are invited.',
  member: 'You are a member.',
  administrator: 'You are an administrator.',
  owner: 'You own this group.',
};

export const GroupSummary = (props: GroupPanelProps) => {
  const openForum = (): void => {
    props.controls.forums.commands.open(props.details.id);
    props.controls.openGroup.close();
  };
  return (
    <div class={styles['page']}>
      <div class={styles['summary']}>
        <GroupBadgeImage code={props.details.badge} loadBadgeImage={props.controls.loadBadgeImage} />
        <div class={styles['words']}>
          <strong>{props.details.name}</strong>
          <span>
            {props.details.memberCount} of {props.details.capacity} members
          </span>
        </div>
      </div>
      <p class={styles['text']}>{props.details.description}</p>
      <p class={styles['text']}>
        <Show when={props.details.foundedOn} fallback={<>Founded by {props.details.ownerName}.</>}>
          {(date) => (
            <>
              Founded by {props.details.ownerName} on {describeDate(date())}.
            </>
          )}
        </Show>{' '}
        {ACCESS_TEXTS[props.details.access]}{' '}
        {props.details.canMembersDecorate ? 'Members can decorate the group room.' : ''}
      </p>
      <div class={styles['buttons']}>
        <Show when={props.details.roomId > 0}>
          <PushButton onPress={() => props.onEnterRoom(props.details.roomId)}>
            Go to {props.details.roomName}
          </PushButton>
        </Show>
        <Show when={props.details.hasForum}>
          <PushButton onPress={openForum}>Open the forum</PushButton>
        </Show>
      </div>
      <p class={styles['text']}>{ROLE_TEXTS[props.details.role]}</p>
      <MembershipButtons {...props} />
    </div>
  );
};
