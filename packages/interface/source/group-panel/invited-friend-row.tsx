import type { Friend, InvitationProgress } from '@volt/world';
import etchedStyles from '../etched-box/etched-box.module.css';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import faceStyles from '../player-face/cropped-face.module.css';
import { PlayerFace } from '../player-face/player-face.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './friend-inviter.module.css';

interface InvitedFriendRowProps {
  readonly friend: Friend;
  readonly groupId: number;
  readonly controls: GroupControls;
  readonly onOpenProfile: (accountId: number) => void;
}

const PROGRESS_KEYS: Readonly<Record<InvitationProgress, WindowTextKey>> = {
  sending: 'groups.invite_friends.sending',
  sent: 'groups.invite_friends.sent',
};

export const InvitedFriendRow = (props: InvitedFriendRowProps) => {
  const readText = useWindowTexts();
  const progress = followSource(props.controls.groupMembers, (groupMembers) =>
    groupMembers.findInvitationProgress(props.groupId, props.friend.id),
  );
  const title = (): string => {
    const reached = progress();
    return readText(reached ? PROGRESS_KEYS[reached] : 'groups.invite_friends.invite');
  };
  return (
    <div class={[etchedStyles['box'], styles['row']]}>
      <button
        class={[styles['face'], faceStyles['cropped']]}
        type="button"
        title={readText('group.members.showinfo')}
        aria-label={`Profile of ${props.friend.name}`}
        onClick={() => props.onOpenProfile(props.friend.id)}
      >
        <PlayerFace figure={props.friend.figure} />
      </button>
      <span class={styles['friend']}>{props.friend.name}</span>
      <PushButton
        label={`${title()} ${props.friend.name}`}
        isDisabled={progress() !== undefined}
        onPress={() => props.controls.members.inviteFriend(props.groupId, props.friend.id)}
      >
        {title()}
      </PushButton>
    </div>
  );
};
