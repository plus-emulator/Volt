import type { GroupDetails } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { describeDate } from '../describe-time.ts';
import type { GroupControls } from '../group-controls.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import { JoinButton } from '../group-panel/join-button.tsx';
import { ROLE_ICONS, ROLE_TEXTS } from '../group-panel/membership-line.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import styles from './profile-groups.module.css';

interface ProfileGroupDetailsProps {
  readonly details: GroupDetails;
  readonly controls: GroupControls;
  readonly onEnterRoom: (roomId: number) => void;
}

export const ProfileGroupDetails = (props: ProfileGroupDetailsProps) => (
  <article class={styles['group']}>
    <span class={styles['logo']}>
      <GroupBadgeImage code={props.details.badge} loadBadgeImage={props.controls.loadBadgeImage} />
    </span>
    <div class={styles['heading']}>
      <b>{props.details.name}</b>
      <small>
        Created <Show when={props.details.foundedOn}>{(date) => describeDate(date())}</Show> by{' '}
        {props.details.ownerName}
      </small>
      <p class={styles['description']}>{props.details.description}</p>
    </div>
    <div class={styles['counts']}>
      <LinkButton onPress={() => props.controls.commands.open(props.details.id)}>
        <b>Members: {props.details.memberCount}</b>
      </LinkButton>
      <Show when={props.details.requestCount > 0}>
        <LinkButton onPress={() => props.controls.commands.open(props.details.id)}>
          <b>Pending: {props.details.requestCount}</b>
        </LinkButton>
      </Show>
    </div>
    <div class={styles['links']}>
      <Show when={props.details.roomId > 0}>
        <LinkButton onPress={() => props.onEnterRoom(props.details.roomId)}>Go to Group homeroom</LinkButton>
      </Show>
      <Show when={props.details.hasForum}>
        <LinkButton onPress={() => props.controls.forums.commands.open(props.details.id)}>View group forum</LinkButton>
      </Show>
    </div>
    <div class={styles['membership']}>
      <JoinButton details={props.details} onJoin={props.controls.commands.join} />
      <Show when={props.details.role !== 'none'}>
        <span class={styles['role']}>
          <Show when={ROLE_ICONS[props.details.role]}>{(icon) => <ArtIcon name={icon().name} title="" />}</Show>
          {ROLE_TEXTS[props.details.role]}
        </span>
      </Show>
    </div>
  </article>
);
