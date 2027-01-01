import type { Friend } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { Contributions } from '../contributions.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './conversation-buttons.module.css';

interface ConversationButtonsProps {
  readonly controls: FriendsControls;
  readonly contributions: Contributions;
  readonly friend: Friend;
  readonly onOpenProfile: (accountId: number) => void;
  readonly onReport: (friend: Friend) => void;
}

export const ConversationButtons = (props: ConversationButtonsProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['buttons']}>
      <PushButton
        label={readText('messenger.followfriend.tooltip')}
        onPress={() => props.controls.commands.follow(props.friend.id)}
      >
        <ArtIcon name="conversation-visit" title="Follow" />
      </PushButton>
      <PushButton
        label={readText('infostand.profile.link.tooltip')}
        onPress={() => props.onOpenProfile(props.friend.id)}
      >
        <span class={styles['card']}>
          <ArtIcon name="conversation-profile" title="Profile" />
        </span>
      </PushButton>
      <PushButton
        label={readText('messenger.window.button.report.tooltip')}
        onPress={() => props.onReport(props.friend)}
      >
        {readText('messenger.window.button.report')}
      </PushButton>
      <TargetButtons buttons={props.contributions.buttons.friend} target={props.friend} />
      <button
        class={styles['end']}
        type="button"
        aria-label="Close this chat"
        onClick={() => props.controls.commands.leaveConversation(props.friend.id)}
      >
        <span class={styles['cross']}>×</span>
      </button>
    </div>
  );
};
