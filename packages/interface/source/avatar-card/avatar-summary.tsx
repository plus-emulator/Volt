import type { Avatar } from '@volt/world';
import { Loading, Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { BadgeRow } from '../badge-row/badge-row.tsx';
import { FigureImage } from '../figure-image/figure-image.tsx';
import type { GroupControls } from '../group-controls.ts';
import type { RoomView } from '../room-view.ts';
import styles from './avatar-card.module.css';
import { FavouriteGroup } from './favourite-group.tsx';
import { MottoField } from './motto-field.tsx';

interface AvatarSummaryProps {
  readonly avatar: Avatar;
  readonly badges: BadgeControls;
  readonly groups: GroupControls;
  readonly isOwnAvatar: boolean;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly onChangeMotto: (motto: string) => void;
}

export const AvatarSummary = (props: AvatarSummaryProps) => (
  <div class={styles['summary']}>
    <Loading>
      <FigureImage avatar={props.avatar} loadFigureImage={props.loadFigureImage} />
    </Loading>
    <div class={styles['details']}>
      <strong class={styles['name']}>{props.avatar.name}</strong>
      <Show when={props.isOwnAvatar} fallback={<p class={styles['motto']}>{props.avatar.motto}</p>}>
        <MottoField motto={props.avatar.motto} onChange={props.onChangeMotto} />
      </Show>
      <Show when={props.avatar.groupName}>
        {(name) => <FavouriteGroup id={props.avatar.groupId} name={name()} controls={props.groups} />}
      </Show>
      <p class={styles['fact']}>Achievement score: {props.avatar.achievementScore}</p>
      <BadgeRow accountId={props.avatar.accountId} controls={props.badges} />
    </div>
  </div>
);
