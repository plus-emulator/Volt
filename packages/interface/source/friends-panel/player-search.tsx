import type { FoundPlayer, Friend, Player } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { isUprightPhone } from '../is-phone.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { FriendAlert } from './friend-alert.tsx';
import { FoundPlayers } from './found-players.tsx';
import { MeetingOffer } from './meeting-offer.tsx';
import styles from './player-row.module.css';
import { SearchFooter } from './search-footer.tsx';

interface PlayerSearchProps {
  readonly controls: FriendsControls;
  readonly player: Player;
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly onOpenProfile: (accountId: number) => void;
}

interface SearchResultsProps extends PlayerSearchProps {
  readonly players: readonly FoundPlayer[];
  readonly onAsk: (playerName: string) => void;
}

const SearchResults = (props: SearchResultsProps) => {
  const readText = useWindowTexts();
  const describeCount = (
    caption: 'friendscaption' | 'otherscaption',
    nobody: 'nofriendsfound' | 'noothersfound',
    count: number,
  ): string => readText(`friendlist.search.${count > 0 ? caption : nobody}`, { cnt: count });
  const ownId = followSource(props.player, ({ details }) => details?.id ?? 0);
  const playersByFriendship = createMemo(() =>
    Object.groupBy(props.players, ({ id }) => (props.friendsById.has(id) ? 'friends' : 'others')),
  );
  const foundFriends = () => playersByFriendship().friends ?? [];
  const foundOthers = () => playersByFriendship().others ?? [];
  return (
    <>
      <FoundPlayers
        {...props}
        heading={describeCount('friendscaption', 'nofriendsfound', foundFriends().length)}
        players={foundFriends()}
        ownId={ownId()}
      />
      <FoundPlayers
        {...props}
        heading={describeCount('otherscaption', 'noothersfound', foundOthers().length)}
        players={foundOthers()}
        ownId={ownId()}
      />
    </>
  );
};

export const PlayerSearch = (props: PlayerSearchProps) => {
  const { friends } = props.controls;
  const readText = useWindowTexts();
  const [query, setQuery] = createSignal('');
  const [askedName, setAskedName] = createSignal<string | undefined>();
  const foundPlayers = followSource(friends, (source) => source.foundPlayers);
  const name = () => query().trim();
  const canMeetPlayers = () => isUprightPhone() && name() === '';
  const search = (): void => {
    if (name() !== '') props.controls.commands.searchPlayers(name());
  };
  const ask = (playerName: string): void => {
    props.controls.commands.requestFriendship(playerName);
    if (friends.askedNames.has(playerName)) setAskedName(playerName);
  };

  return (
    <>
      <div class={styles['rows']}>
        <Show
          when={canMeetPlayers()}
          fallback={
            <Show when={foundPlayers()}>
              {(players) => <SearchResults {...props} players={players()} onAsk={ask} />}
            </Show>
          }
        >
          <MeetingOffer onAccept={props.controls.commands.meetPlayers} />
        </Show>
      </div>
      <Show when={askedName()}>
        {(playerName) => (
          <FriendAlert
            title={readText('friendlist.friendrequestsent.title')}
            text={readText('friendlist.friendrequestsent.text', { user_name: playerName() })}
            onClose={() => setAskedName(undefined)}
          />
        )}
      </Show>
      <SearchFooter text={query()} onInput={setQuery} onSearch={search} />
    </>
  );
};
