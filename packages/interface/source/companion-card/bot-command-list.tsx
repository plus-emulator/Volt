import type { Avatar, CompanionPermissions } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import type { CompanionControls } from '../companion-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { CompanionTask } from './companion-task.ts';

interface BotCommandListProps {
  readonly bot: Avatar;
  readonly permissions: CompanionPermissions;
  readonly controls: CompanionControls;
  readonly onStart: (task: CompanionTask) => void;
}

export const BotCommandList = (props: BotCommandListProps) => {
  const { commands } = props.controls;
  const readText = useWindowTexts();
  return (
    <>
      <Show when={props.permissions.canChange}>
        <MenuCommand onPress={() => props.onStart('name')}>{readText('avatar.widget.change_bot_name')}</MenuCommand>
        <MenuCommand onPress={() => commands.dressLikePlayer(props.bot.accountId)}>
          {readText('avatar.widget.dress_up')}
        </MenuCommand>
        <MenuCommand onPress={() => props.onStart('speech')}>{readText('avatar.widget.setup_chat')}</MenuCommand>
        <MenuCommand onPress={() => commands.toggleWalking(props.bot.accountId)}>
          {readText('avatar.widget.random_walk')}
        </MenuCommand>
        <MenuCommand onPress={() => commands.toggleDance(props.bot.accountId)}>
          {readText('avatar.widget.dance')}
        </MenuCommand>
      </Show>
      <Show when={props.permissions.canPickUp}>
        <MenuCommand onPress={() => commands.pickUp({ kind: 'bot', id: props.bot.accountId })}>
          {readText('avatar.widget.pick_up')}
        </MenuCommand>
      </Show>
    </>
  );
};
