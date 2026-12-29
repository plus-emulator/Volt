import type { Friend } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import { TextField } from '../text-field/text-field.tsx';
import { FoundPlayers } from './found-players.tsx';
import footerStyles from './friend-list-footer.module.css';
import { MeetingOffer } from './meeting-offer.tsx';
import styles from './player-row.module.css';

const LONGEST_NAME = 125;

interface PlayerSearchProps {
  readonly controls: FriendsControls;
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}

export const PlayerSearch = (props: PlayerSearchProps) => {
  const { friends } = props.controls;
  const [query, setQuery] = createSignal('');
  const name = createMemo(() => query().trim());
  const foundPlayers = followSource(friends, (source) => source.foundPlayers);
  const playersByFriendship = () =>
    Object.groupBy(foundPlayers(), ({ id }) => (props.friendsById.has(id) ? 'friends' : 'others'));

  followSearch(
    () => ({ query: name() }),
    (wanted) => {
      if (wanted.query !== '') props.controls.searchPlayers(wanted.query);
    },
  );

  return (
    <>
      <div class={styles['rows']}>
        <Show when={name() !== ''} fallback={<MeetingOffer onAccept={props.controls.meetPlayers} />}>
          <FoundPlayers {...props} title="Friends" players={playersByFriendship().friends ?? []} />
          <FoundPlayers {...props} title="Other players" players={playersByFriendship().others ?? []} />
        </Show>
      </div>
      <footer class={footerStyles['footer']}>
        <div class={footerStyles['search']}>
          <TextField
            type="search"
            label="Name of a player"
            longestText={LONGEST_NAME}
            text={query()}
            onInput={setQuery}
          />
          <PushButton isDisabled={name() === ''} onPress={() => props.controls.searchPlayers(name())}>
            <ArtIcon name="friend-search" title="" />
            Search
          </PushButton>
        </div>
      </footer>
    </>
  );
};
