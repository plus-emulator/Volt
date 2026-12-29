import type { Avatar } from '@volt/world';
import { Loading, Show } from 'solid-js';
import { BadgeRow } from '../badge-row/badge-row.tsx';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { GroupBadgeButton } from '../group-badge-button/group-badge-button.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import { RelationshipList } from '../relationship-list/relationship-list.tsx';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import styles from './avatar-card.module.css';
import { AvatarFacts } from './avatar-facts.tsx';
import { ChangeName } from './change-name.tsx';
import { MottoField } from './motto-field.tsx';

interface AvatarCardProps {
  readonly target: Avatar;
  readonly isOwnAvatar: boolean;
  readonly isChangingName: boolean;
  readonly people: PeopleControls;
  readonly onClose: () => void;
}

export const AvatarCard = (props: AvatarCardProps) => {
  const { avatar, badges, contributions, groups, profile } = props.people;
  const openProfile = (): void => profile.open(props.target.accountId);
  return (
    <SelectionCard
      label="Selected avatar"
      title={
        <button class={styles['name']} type="button" title="Click to view profile" onClick={openProfile}>
          <span class={styles['home']} />
          {props.target.name}
        </button>
      }
      onClose={props.onClose}
    >
      <div class={styles['looks']}>
        <button class={styles['portrait']} type="button" aria-label="Open profile" onClick={openProfile}>
          <Loading>
            <FigureImage avatar={props.target} />
          </Loading>
        </button>
        <div class={styles['badges']}>
          <BadgeRow accountId={props.target.accountId} controls={badges}>
            <span class={styles['group']}>
              <Show when={props.target.groupName}>
                {(name) => <GroupBadgeButton groupId={props.target.groupId} title={name()} controls={groups} />}
              </Show>
            </span>
          </BadgeRow>
        </div>
      </div>
      <div>
        <Show when={props.isOwnAvatar} fallback={<p class={styles['motto']}>{props.target.motto}</p>}>
          <MottoField motto={props.target.motto} onChange={avatar.changeMotto} />
        </Show>
      </div>
      <Show when={props.isChangingName}>
        <ChangeName avatar={avatar} player={props.people.player} />
      </Show>
      <AvatarFacts avatar={props.target} isOwnAvatar={props.isOwnAvatar} announcements={props.people.announcements} />
      <div class={styles['relationships']}>
        <RelationshipList accountId={props.target.accountId} controls={profile} />
      </div>
      <PlacedParts parts={contributions.parts.avatarCard} place={{ avatar: props.target }} />
    </SelectionCard>
  );
};
