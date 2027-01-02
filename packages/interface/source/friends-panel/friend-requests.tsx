import type { FriendRequest } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { findRowHeight } from './find-row-height.ts';
import { FriendRequestRow } from './friend-request-row.tsx';
import footerStyles from './friend-list-footer.module.css';
import styles from './friend-list.module.css';
import rowStyles from './player-row.module.css';

interface FriendRequestsProps {
  readonly controls: FriendsControls;
  readonly requests: readonly FriendRequest[];
  readonly onOpenProfile: (accountId: number) => void;
}

const createAnswers = (props: FriendRequestsProps) => {
  const friendsById = followSource(props.controls.friends, (friends) => friends.friendsById);
  const isAccepted = ({ playerId }: FriendRequest): boolean => friendsById().has(playerId);
  const [declined, setDeclined] = createSignal<ReadonlySet<FriendRequest>>(new Set());
  const noteDeclined = (requests: readonly FriendRequest[]): void => {
    setDeclined((known) => known.union(new Set(requests)));
  };
  const shownRequests = createMemo<readonly FriendRequest[]>((shown = []) => {
    const kept = shown.filter(
      (request) => props.requests.includes(request) || isAccepted(request) || declined().has(request),
    );
    return [...new Set([...kept, ...props.requests])];
  });
  const acceptAll = (): void => props.controls.commands.acceptRequests(props.requests.map(({ playerId }) => playerId));
  const declineAll = (): void => {
    noteDeclined(props.requests);
    props.controls.commands.declineAllRequests();
  };
  return {
    acceptAll,
    declineAll,
    isAccepted,
    shownRequests,
    isDeclined: (request: FriendRequest): boolean => declined().has(request),
    decline: (request: FriendRequest): void => {
      noteDeclined([request]);
      props.controls.commands.declineRequest(request.playerId);
    },
  };
};

export const FriendRequests = (props: FriendRequestsProps) => {
  const readText = useWindowTexts();
  const { acceptAll, decline, declineAll, isAccepted, isDeclined, shownRequests } = createAnswers(props);
  const describeOutcome = (request: FriendRequest): string | undefined => {
    if (isDeclined(request)) return readText('friendlist.request.declined');
    return isAccepted(request) ? readText('friendlist.request.accepted') : undefined;
  };
  return (
    <>
      <div class={styles['list']}>
        <Show
          when={shownRequests().length > 0}
          fallback={
            <div class={rowStyles['row']} data-striped="">
              {readText('friendlist.requests.norequests')}
            </div>
          }
        >
          <VirtualGrid entries={shownRequests()} cellHeight={findRowHeight()}>
            {(request, position) => (
              <FriendRequestRow
                {...props}
                request={request()}
                outcome={describeOutcome(request())}
                isStriped={position % 2 === 0}
                onDecline={() => decline(request())}
              />
            )}
          </VirtualGrid>
        </Show>
      </div>
      <footer class={[footerStyles['footer'], footerStyles['answers']]} data-part="tray">
        <PushButton isDisabled={props.requests.length === 0} onPress={acceptAll}>
          <ArtIcon name="friend-accept" title="" />
          <span>{readText('friendlist.requests.acceptall')}</span>
        </PushButton>
        <PushButton isDisabled={props.requests.length === 0} onPress={declineAll}>
          <ArtIcon name="friend-decline" title="" />
          <span>{readText('friendlist.requests.dismissall')}</span>
        </PushButton>
      </footer>
    </>
  );
};
