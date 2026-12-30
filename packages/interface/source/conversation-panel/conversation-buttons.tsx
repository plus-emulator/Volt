import type { Friend } from '@volt/world';
import { Show } from 'solid-js';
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
      <Show when={props.friend.isOnline}>
        <PushButton
          label={readText('messenger.followfriend.tooltip')}
          onPress={() => props.controls.follow(props.friend.id)}
        >
          <ArtIcon name="conversation-visit" title="Follow" />
        </PushButton>
      </Show>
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
        onClick={() => props.controls.leaveConversation(props.friend.id)}
      >
        <span class={styles['cross']}>×</span>
      </button>
    </div>
  );
};
