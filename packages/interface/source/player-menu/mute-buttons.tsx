import { For } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import type { ModerationControls } from '../moderation-controls.ts';

interface MuteButtonsProps {
  readonly mutes: readonly { readonly minutes: number; readonly title: string }[];
  readonly accountId: number;
  readonly moderation: ModerationControls;
}

export const MuteButtons = (props: MuteButtonsProps) => (
  <For each={props.mutes}>
    {({ minutes, title }) => (
      <MenuCommand onPress={() => props.moderation.mute(props.accountId, minutes)}>{title}</MenuCommand>
    )}
  </For>
);
