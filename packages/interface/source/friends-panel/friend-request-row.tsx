import type { FriendRequest } from '@volt/world';
import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { isPhone } from '../is-phone.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './player-row.module.css';
import { ProfileButton } from './profile-button.tsx';
import { ProfileChoice } from './profile-choice.tsx';

interface FriendRequestRowProps {
  readonly controls: FriendsControls;
  readonly request: FriendRequest;
  readonly isAccepted: boolean;
  readonly onOpenProfile: (accountId: number) => void;
}

export const FriendRequestRow = (props: FriendRequestRowProps) => {
  const readText = useWindowTexts();
  return (
    <li class={[styles['row'], styles[props.isAccepted ? 'answered' : 'request']]}>
      <Show
        when={isPhone()}
        fallback={
          <>
            <ProfileButton
              accountId={props.request.playerId}
              playerName={props.request.name}
              onOpenProfile={props.onOpenProfile}
            />
            <span class={styles['name']}>{props.request.name}</span>
          </>
        }
      >
        <ProfileChoice player={props.request} note="" onPress={() => props.onOpenProfile(props.request.playerId)} />
      </Show>
      <Show
        when={!props.isAccepted}
        fallback={<span class={styles['outcome']}>{readText('friendlist.request.accepted')}</span>}
      >
        <ArtButton
          icon="friend-accept"
          title="✓"
          label={`${readText('friendlist.tip.accept')}: ${props.request.name}`}
          tip={readText('friendlist.tip.accept')}
          onPress={() => props.controls.acceptRequest(props.request.playerId)}
        />
        <ArtButton
          icon="friend-decline"
          title="✕"
          label={`${readText('friendlist.tip.decline')}: ${props.request.name}`}
          tip={readText('friendlist.tip.decline')}
          onPress={() => props.controls.declineRequest(props.request.playerId)}
        />
      </Show>
    </li>
  );
};
