import { type Avatar, type BOT_SKILLS, type CompanionPermissions, hasBotSkill } from '@volt/world';
import { Show } from 'solid-js';
import { MenuCommand } from '../menu-frame/menu-command.tsx';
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
  const canUse = (skill: keyof typeof BOT_SKILLS): boolean =>
    props.permissions.canChange && hasBotSkill(props.bot.botMenu, skill);
  return (
    <>
      <Show when={canUse('name')}>
        <MenuCommand onPress={() => props.onStart('name')}>{readText('avatar.widget.change_bot_name')}</MenuCommand>
      </Show>
      <Show when={canUse('figure')}>
        <MenuCommand onPress={() => commands.dressLikePlayer(props.bot.accountId)}>
          {readText('avatar.widget.dress_up')}
        </MenuCommand>
      </Show>
      <Show when={canUse('speech')}>
        <MenuCommand onPress={() => props.onStart('speech')}>{readText('avatar.widget.setup_chat')}</MenuCommand>
      </Show>
      <Show when={canUse('walking')}>
        <MenuCommand onPress={() => commands.toggleWalking(props.bot.accountId)}>
          {readText('avatar.widget.random_walk')}
        </MenuCommand>
      </Show>
      <Show when={canUse('dance')}>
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
