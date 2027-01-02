import type { FriendRequest } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import type { FramePlacer } from '../following-frame/place-frame.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import type { RoomView } from '../room-view.ts';
import touchStyles from '../touch-area/touch-area.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './friend-request-card.module.css';

const POINTER_OVER_HEAD = 16;

const placeOverHead: FramePlacer = ({ x, y }) => ({ x, y: y + POINTER_OVER_HEAD });

interface FriendRequestCardProps {
  readonly request: FriendRequest;
  readonly friends: FriendsControls;
  readonly followAvatar: RoomView['followAvatar'];
  readonly onOpenProfile: (accountId: number) => void;
  readonly onClose: () => void;
}

export const FriendRequestCard = (props: FriendRequestCardProps) => {
  const readText = useWindowTexts();
  const from = () => readText('widget.friendrequest.from', { username: props.request.name });
  return (
    <FollowingFrame
      follow={(onMove) => props.followAvatar({ accountId: props.request.playerId, kind: 'player' }, onMove)}
      place={placeOverHead}
      isOverWindows
    >
      <section class={styles['card']} aria-label={from()}>
        <button class={styles['sender']} type="button" onClick={() => props.onOpenProfile(props.request.playerId)}>
          <ArtIcon name="card-profile" title="" />
          <span class={styles['text']}>{from()}</span>
        </button>
        <button
          class={[touchStyles['wide'], styles['close']]}
          type="button"
          aria-label="Close"
          onClick={() => props.onClose()}
        />
        <span class={styles['decline']}>
          <LinkButton onPress={() => props.friends.commands.declineRequest(props.request.playerId)}>
            {readText('widget.friendrequest.decline')}
          </LinkButton>
        </span>
        <span class={styles['accept']}>
          <LookButton look="thick" onPress={() => props.friends.commands.acceptRequests([props.request.playerId])}>
            <ArtIcon name="request-accept" title="" />
            {readText('widget.friendrequest.accept')}
          </LookButton>
        </span>
      </section>
    </FollowingFrame>
  );
};
