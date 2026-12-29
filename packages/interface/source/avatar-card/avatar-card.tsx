import type { Avatar } from '@volt/world';
import { Loading, Show } from 'solid-js';
import { BadgeRow } from '../badge-row/badge-row.tsx';
import { isCarrying } from '../follow-carried-item.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { GroupBadgeButton } from '../group-badge-button/group-badge-button.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { RelationshipList } from '../relationship-list/relationship-list.tsx';
import type { RoomView } from '../room-view.ts';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import styles from './avatar-card.module.css';
import { CarriedItem } from './carried-item.tsx';
import { ChangeName } from './change-name.tsx';
import { MottoField } from './motto-field.tsx';

interface AvatarCardProps {
  readonly target: Avatar;
  readonly isOwnAvatar: boolean;
  readonly people: PeopleControls;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly onClose: () => void;
}

export const AvatarCard = (props: AvatarCardProps) => {
  const { avatar, badges, groups, profile } = props.people;
  const openProfile = (): void => profile.open(props.target.accountId);
  return (
    <SelectionCard
      label="Selected avatar"
      title={
        <button class={styles['name']} type="button" title="Click to view profile" onClick={openProfile}>
          {props.target.name}
        </button>
      }
      onClose={props.onClose}
    >
      <div class={styles['looks']}>
        <button class={styles['portrait']} type="button" aria-label="Open profile" onClick={openProfile}>
          <Loading>
            <FigureImage avatar={props.target} loadFigureImage={props.loadFigureImage} />
          </Loading>
        </button>
        <div class={styles['badges']}>
          <BadgeRow accountId={props.target.accountId} controls={badges}>
            <Show when={props.target.groupName}>
              {(name) => (
                <span class={styles['group']}>
                  <GroupBadgeButton groupId={props.target.groupId} title={name()} controls={groups} />
                </span>
              )}
            </Show>
          </BadgeRow>
        </div>
      </div>
      <div>
        <Show when={props.isOwnAvatar} fallback={<p class={styles['motto']}>{props.target.motto}</p>}>
          <MottoField motto={props.target.motto} onChange={avatar.changeMotto} />
        </Show>
      </div>
      <Show when={props.isOwnAvatar}>
        <ChangeName avatar={avatar} player={props.people.player} />
      </Show>
      <p class={styles['score']}>
        Achievement score: <span>{props.target.achievementScore}</span>
      </p>
      <Show when={isCarrying(props.target)}>
        <CarriedItem itemId={props.target.carriedItemId} controls={props.people.announcements} />
      </Show>
      <RelationshipList accountId={props.target.accountId} controls={profile} />
    </SelectionCard>
  );
};
