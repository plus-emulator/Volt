import type { FoundPlayer } from '@volt/world';
import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { isUprightPhone } from '../is-phone.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ChatButton } from './friend-contact.tsx';
import styles from './player-row.module.css';
import { ProfileButton } from './profile-button.tsx';
import { ProfileChoice } from './profile-choice.tsx';

interface FoundPlayerRowProps {
  readonly player: FoundPlayer;
  readonly isFriend: boolean;
  readonly canAsk: boolean;
  readonly controls: FriendsControls;
  readonly onAsk: (playerName: string) => void;
  readonly onOpenProfile: (accountId: number) => void;
}

export const FoundPlayerRow = (props: FoundPlayerRowProps) => {
  const readText = useWindowTexts();
  return (
    <div class={[styles['row'], styles[props.isFriend ? 'known' : 'found']]}>
      <Show
        when={isUprightPhone()}
        fallback={
          <>
            <span class={styles['face']}>
              <Show when={props.player.figure}>
                <SpeakerFace speaker={{ figure: props.player.figure, kind: 'player' }} />
              </Show>
            </span>
            <ProfileButton
              accountId={props.player.id}
              playerName={props.player.name}
              onOpenProfile={props.onOpenProfile}
            />
            <span class={styles['name']}>{props.player.name}</span>
          </>
        }
      >
        <ProfileChoice
          player={props.player}
          note={props.player.motto}
          onPress={() => props.onOpenProfile(props.player.id)}
        />
      </Show>
      <Show when={props.canAsk}>
        <ArtButton
          icon="friend-ask-for-friend"
          title="+"
          label={`${readText('friendlist.tip.addfriend')}: ${props.player.name}`}
          tip={readText('friendlist.tip.addfriend')}
          onPress={() => props.onAsk(props.player.name)}
        />
      </Show>
      <Show when={props.isFriend}>
        <ChatButton friend={props.player} controls={props.controls} />
      </Show>
    </div>
  );
};
