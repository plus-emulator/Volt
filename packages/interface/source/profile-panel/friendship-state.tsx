import type { PlayerProfile } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-identity.module.css';

interface FriendshipStateProps {
  readonly shown: PlayerProfile;
  readonly isOwnProfile: boolean;
  readonly controls: FriendsControls;
}

export const FriendshipState = (props: FriendshipStateProps) => {
  const { friends, requestFriendship } = props.controls;
  const readText = useWindowTexts();
  const isFriend = followSource(friends, ({ friendsById }) => friendsById.has(props.shown.accountId));
  const isAsked = followSource(friends, ({ askedNames }) => askedNames.has(props.shown.name));
  const isFull = followSource(friends, (source) => !source.hasRoomFor(1));
  return (
    <Switch
      fallback={
        <Show when={!isFull()}>
          <span class={styles['ask']}>
            <PushButton onPress={() => requestFriendship(props.shown.name)}>
              {readText('extendedprofile.addasafriend')}
            </PushButton>
          </span>
        </Show>
      }
    >
      <Match when={props.isOwnProfile || isFriend()}>
        <strong class={styles['friend']}>
          <ArtIcon name="profile-friend" title="✓" />
          {readText(props.isOwnProfile ? 'extendedprofile.me' : 'extendedprofile.friend')}
        </strong>
      </Match>
      <Match when={isAsked() || props.shown.hasAskedFriendship}>
        <i class={styles['asked']}>{readText('extendedprofile.friendrequestsent')}</i>
      </Match>
    </Switch>
  );
};
