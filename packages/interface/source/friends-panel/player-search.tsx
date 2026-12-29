import type { Friend } from '@volt/world';
import { createEffect, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { RoomView } from '../room-view.ts';
import { TextField } from '../text-field/text-field.tsx';
import { FoundPlayers } from './found-players.tsx';
import footerStyles from './friend-list-footer.module.css';
import { MeetingOffer } from './meeting-offer.tsx';
import styles from './player-row.module.css';

const TYPING_PAUSE_MILLISECONDS = 250;

interface PlayerSearchProps {
  readonly controls: FriendsControls;
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}

export const PlayerSearch = (props: PlayerSearchProps) => {
  const { friends } = props.controls;
  const [query, setQuery] = createSignal('');
  const foundPlayers = followSource(friends, (source) => source.foundPlayers);
  const playersByFriendship = () =>
    Object.groupBy(foundPlayers(), ({ id }) => (props.friendsById.has(id) ? 'friends' : 'others'));

  createEffect(
    () => query().trim(),
    (name) => {
      if (name === '') return undefined;
      const timer = setTimeout(() => props.controls.searchPlayers(name), TYPING_PAUSE_MILLISECONDS);
      return () => clearTimeout(timer);
    },
  );

  return (
    <>
      <div class={styles['rows']}>
        <Show when={query().trim() !== ''} fallback={<MeetingOffer onAccept={props.controls.meetPlayers} />}>
          <FoundPlayers {...props} title="Friends" players={playersByFriendship().friends ?? []} />
          <FoundPlayers {...props} title="Other players" players={playersByFriendship().others ?? []} />
        </Show>
      </div>
      <footer class={footerStyles['footer']}>
        <TextField type="search" label="Name of a player" text={query()} onInput={setQuery} />
      </footer>
    </>
  );
};
