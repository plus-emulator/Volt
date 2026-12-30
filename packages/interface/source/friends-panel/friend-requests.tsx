import type { FriendRequest } from '@volt/world';
import { createMemo, For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { FriendRequestRow } from './friend-request-row.tsx';
import footerStyles from './friend-list-footer.module.css';
import styles from './player-row.module.css';

interface FriendRequestsProps {
  readonly controls: FriendsControls;
  readonly requests: readonly FriendRequest[];
  readonly onOpenProfile: (accountId: number) => void;
}

export const FriendRequests = (props: FriendRequestsProps) => {
  const readText = useWindowTexts();
  const friendsById = followSource(props.controls.friends, (friends) => friends.friendsById);
  const isAccepted = ({ playerId }: FriendRequest): boolean => friendsById().has(playerId);
  const shownRequests = createMemo<readonly FriendRequest[]>((shown = []) => {
    const kept = shown.filter((request) => props.requests.includes(request) || isAccepted(request));
    return [...new Set([...kept, ...props.requests])];
  });
  const acceptAll = (): void => {
    for (const { playerId } of props.requests) props.controls.acceptRequest(playerId);
  };
  return (
    <>
      <ul class={styles['rows']}>
        <For
          each={shownRequests()}
          fallback={<li class={styles['row']}>{readText('friendlist.requests.norequests')}</li>}
        >
          {(request) => <FriendRequestRow {...props} request={request} isAccepted={isAccepted(request)} />}
        </For>
      </ul>
      <footer class={[footerStyles['footer'], footerStyles['answers']]}>
        <PushButton isDisabled={props.requests.length === 0} onPress={acceptAll}>
          <ArtIcon name="friend-accept" title="" />
          <span>{readText('friendlist.requests.acceptall')}</span>
        </PushButton>
        <PushButton isDisabled={props.requests.length === 0} onPress={props.controls.declineAllRequests}>
          <ArtIcon name="friend-decline" title="" />
          <span>{readText('friendlist.requests.dismissall')}</span>
        </PushButton>
      </footer>
    </>
  );
};
