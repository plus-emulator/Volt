import { For } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import type { ModerationControls } from '../moderation-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface MuteButtonsProps {
  readonly mutes: readonly { readonly minutes: number; readonly titleKey: WindowTextKey }[];
  readonly accountId: number;
  readonly moderation: ModerationControls;
}

export const MuteButtons = (props: MuteButtonsProps) => {
  const readText = useWindowTexts();
  return (
    <For each={props.mutes}>
      {({ minutes, titleKey }) => (
        <MenuCommand onPress={() => props.moderation.mute(props.accountId, minutes)}>{readText(titleKey)}</MenuCommand>
      )}
    </For>
  );
};
