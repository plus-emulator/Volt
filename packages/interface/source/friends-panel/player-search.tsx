import type { Friend, Player } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSearch } from '../follow-search.ts';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { HiddenText } from '../hidden-text/hidden-text.tsx';
import { isPhone } from '../is-phone.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { FoundPlayers } from './found-players.tsx';
import footerStyles from './friend-list-footer.module.css';
import { MeetingOffer } from './meeting-offer.tsx';
import styles from './player-row.module.css';

const LONGEST_NAME = 125;

interface PlayerSearchProps {
  readonly controls: FriendsControls;
  readonly player: Player;
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly onOpenProfile: (accountId: number) => void;
}

export const PlayerSearch = (props: PlayerSearchProps) => {
  const { friends } = props.controls;
  const [query, setQuery] = createSignal('');
  const name = createMemo(() => query().trim());
  const foundPlayers = followSource(friends, (source) => source.foundPlayers);
  const ownId = followSource(props.player, ({ details }) => details?.id ?? 0);
  const playersByFriendship = createMemo(() =>
    Object.groupBy(foundPlayers(), ({ id }) => (props.friendsById.has(id) ? 'friends' : 'others')),
  );
  const foundFriends = () => playersByFriendship().friends ?? [];
  const foundOthers = () => playersByFriendship().others ?? [];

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
          <FoundPlayers
            {...props}
            heading={foundFriends().length > 0 ? `Friends (${foundFriends().length}) :` : 'No friends found'}
            players={foundFriends()}
            ownId={ownId()}
          />
          <FoundPlayers
            {...props}
            heading={foundOthers().length > 0 ? `Other Habbos (${foundOthers().length}) :` : 'No users found'}
            players={foundOthers()}
            ownId={ownId()}
          />
        </Show>
      </div>
      <footer class={[footerStyles['footer'], footerStyles['search']]}>
        <TextField type="search" label="search" longestText={LONGEST_NAME} text={query()} onInput={setQuery} />
        <PushButton isDisabled={name() === ''} onPress={() => props.controls.searchPlayers(name())}>
          <ArtIcon name="friend-search" title="" />
          <Show when={isPhone()} fallback="search">
            <HiddenText>search</HiddenText>
          </Show>
        </PushButton>
      </footer>
    </>
  );
};
