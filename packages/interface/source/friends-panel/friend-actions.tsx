import { type Friend, RELATIONSHIPS } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import type { ContributionList } from '../contribution-list.ts';
import type { TargetButton } from '../contributions.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './friend-actions.module.css';
import { RELATIONSHIP_SIGNS } from '../relationship-signs.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';

interface FriendActionsProps {
  readonly controls: FriendsControls;
  readonly friend: Friend;
  readonly buttons: ContributionList<TargetButton<Friend>>;
  readonly onOpenProfile: (accountId: number) => void;
  readonly onReport: (friend: Friend) => void;
}

const CHOOSABLE_RELATIONSHIPS = RELATIONSHIPS.filter((relationship) => relationship !== 'none');

export const FriendActions = (props: FriendActionsProps) => {
  const [isRemoving, setIsRemoving] = createSignal(false);
  return (
    <div class={styles['actions']}>
      <Show
        when={isRemoving()}
        fallback={
          <>
            <PushButton onPress={() => props.onOpenProfile(props.friend.id)}>Profile</PushButton>
            <PushButton isDisabled={!props.friend.isOnline} onPress={() => props.controls.follow(props.friend.id)}>
              Follow
            </PushButton>
            <For each={CHOOSABLE_RELATIONSHIPS}>
              {(relationship) => {
                const isChosen = () => props.friend.relationship === relationship;
                return (
                  <PushButton
                    label={relationship}
                    isPressed={isChosen()}
                    onPress={() =>
                      props.controls.changeRelationship(props.friend.id, isChosen() ? 'none' : relationship)
                    }
                  >
                    {RELATIONSHIP_SIGNS[relationship]}
                  </PushButton>
                );
              }}
            </For>
            <TargetButtons buttons={props.buttons} target={props.friend} />
            <PushButton onPress={() => props.onReport(props.friend)}>Report</PushButton>
            <PushButton onPress={() => setIsRemoving(true)}>Remove</PushButton>
          </>
        }
      >
        <span class={styles['question']}>Remove {props.friend.name}?</span>
        <PushButton onPress={() => setIsRemoving(false)}>Cancel</PushButton>
        <PushButton onPress={() => props.controls.remove([props.friend.id])}>Remove</PushButton>
      </Show>
    </div>
  );
};
