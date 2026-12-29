import type { PlayerProfile } from '@volt/world';
import { Loading, Show } from 'solid-js';
import { BlockButton } from '../block-button/block-button.tsx';
import { describeDate, describeElapsed } from '../describe-time.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { FriendButton } from '../friend-button/friend-button.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import type { PeopleControls } from '../people-controls.ts';
import type { RoomView } from '../room-view.ts';
import styles from './profile-panel.module.css';

interface ProfileIdentityProps {
  readonly shown: PlayerProfile;
  readonly isOwnProfile: boolean;
  readonly people: Pick<PeopleControls, 'friends' | 'profile' | 'safety'>;
  readonly loadFigureImage: RoomView['loadFigureImage'];
}

export const ProfileIdentity = (props: ProfileIdentityProps) => (
  <div class={styles['identity']}>
    <Loading>
      <FigureImage avatar={{ figure: props.shown.figure, kind: 'player' }} loadFigureImage={props.loadFigureImage} />
    </Loading>
    <div class={styles['facts']}>
      <strong>{props.shown.name}</strong>
      <i>{props.shown.motto}</i>
      <Show when={props.shown.registeredOn}>
        {(registeredOn) => (
          <span>
            <b>Created:</b> {describeDate(registeredOn())}
          </span>
        )}
      </Show>
      <span>
        <b>Last login:</b> {props.shown.isOnline ? 'now' : describeElapsed(props.shown.secondsSinceVisit)}
      </span>
      <span>
        <b>Achievement score:</b> {props.shown.achievementScore}
      </span>
      <div class={styles['commands']}>
        <span class={styles['presence']} data-online={props.shown.isOnline ? '' : undefined}>
          {props.shown.isOnline ? 'Online' : 'Offline'}
        </span>
        <Show when={!props.isOwnProfile}>
          <FriendButton
            accountId={props.shown.accountId}
            playerName={props.shown.name}
            isAlreadyAsked={props.shown.hasAskedFriendship}
            controls={props.people.friends}
          />
          <BlockButton
            accountId={props.shown.accountId}
            controls={props.people.safety}
            friends={props.people.friends.friends}
          />
        </Show>
      </div>
    </div>
    <Show when={props.isOwnProfile}>
      <div class={styles['changes']}>
        <LinkButton onPress={props.people.profile.changeFigure}>Change Looks</LinkButton>
        <LinkButton onPress={props.people.profile.changeBadges}>Change Badges</LinkButton>
      </div>
    </Show>
  </div>
);
