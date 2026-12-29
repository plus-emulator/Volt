import type { AvatarPermissions } from '@volt/world';
import { For, Show } from 'solid-js';
import type { ModerationControls } from '../moderation-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

const MUTE_MINUTES = [2, 5, 10];
const AMBASSADOR_MUTE = { minutes: 1080, title: 'Mute 18 hours' };
const BANS = [
  { duration: 'hour', title: 'Ban for an hour' },
  { duration: 'day', title: 'Ban for a day' },
  { duration: 'forever', title: 'Ban for good' },
] as const;

interface ModerationButtonsProps {
  readonly accountId: number;
  readonly moderation: ModerationControls;
  readonly permissions: AvatarPermissions;
  readonly isAmbassador: boolean;
}

export const ModerationButtons = (props: ModerationButtonsProps) => (
  <>
    <Show when={props.permissions.canGiveRights}>
      <PushButton onPress={() => props.moderation.giveRights(props.accountId)}>Give rights</PushButton>
    </Show>
    <Show when={props.permissions.canRemoveRights}>
      <PushButton onPress={() => props.moderation.removeRights(props.accountId)}>Remove rights</PushButton>
    </Show>
    <Show when={props.permissions.canKick}>
      <PushButton onPress={() => props.moderation.kick(props.accountId)}>Kick</PushButton>
    </Show>
    <Show when={props.permissions.canMute}>
      <For each={MUTE_MINUTES}>
        {(minutes) => (
          <PushButton onPress={() => props.moderation.mute(props.accountId, minutes)}>Mute {minutes} min</PushButton>
        )}
      </For>
      <Show when={props.isAmbassador}>
        <PushButton onPress={() => props.moderation.mute(props.accountId, AMBASSADOR_MUTE.minutes)}>
          {AMBASSADOR_MUTE.title}
        </PushButton>
      </Show>
    </Show>
    <Show when={props.permissions.canBan}>
      <For each={BANS}>
        {({ duration, title }) => (
          <PushButton onPress={() => props.moderation.ban(props.accountId, duration)}>{title}</PushButton>
        )}
      </For>
    </Show>
  </>
);
