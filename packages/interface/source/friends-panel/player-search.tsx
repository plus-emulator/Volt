import type { Friend, Player } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { isPhone } from '../is-phone.ts';
import { useWindowTexts } from '../window-texts.tsx';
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

export const PlayerSearch = (props: PlayerSearchProps) => {
  const { friends } = props.controls;
  const readText = useWindowTexts();
  const describeCount = (
    caption: 'friendscaption' | 'otherscaption',
    nobody: 'nofriendsfound' | 'noothersfound',
    count: number,
  ): string => readText(`friendlist.search.${count > 0 ? caption : nobody}`, { cnt: count });
  const [query, setQuery] = createSignal('');
  const name = createMemo(() => query().trim());
  const foundPlayers = followSource(friends, (source) => source.foundPlayers);
  const ownId = followSource(props.player, ({ details }) => details?.id ?? 0);
  const playersByFriendship = createMemo(() =>
    Object.groupBy(foundPlayers(), ({ id }) => (props.friendsById.has(id) ? 'friends' : 'others')),
  );
  const foundFriends = () => playersByFriendship().friends ?? [];
  const foundOthers = () => playersByFriendship().others ?? [];

  const search = (wanted: string): void => {
    if (wanted !== '') props.controls.searchPlayers(wanted);
  };
  followSearch(
    () => ({ query: name() }),
    (wanted) => search(wanted.query),
  );

  return (
    <>
      <div class={styles['rows']}>
        <Show when={name() !== ''} fallback={isPhone() && <MeetingOffer onAccept={props.controls.meetPlayers} />}>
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
        </Show>
      </div>
      <SearchFooter text={query()} onInput={setQuery} onSearch={() => search(name())} />
    </>
  );
};
