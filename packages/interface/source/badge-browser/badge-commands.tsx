import { type Badge, type BadgeSlots, removeBadge, wearBadge } from '@volt/world';
import { Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { BadgeDetails } from '../badge-details/badge-details.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './badge-commands.module.css';

interface BadgeCommandsProps {
  readonly badge: Badge;
  readonly slots: BadgeSlots;
  readonly controls: BadgeControls;
}

export const BadgeCommands = (props: BadgeCommandsProps) => {
  const readText = useWindowTexts();
  const isWorn = () => props.slots.some((worn) => worn?.code === props.badge.code);
  const isFull = () => !props.slots.includes(undefined);
  return (
    <footer class={styles['footer']}>
      <img class={styles['picture']} src={props.controls.locateBadge(props.badge.code)} alt="" decoding="async" />
      <BadgeDetails badge={props.badge} controls={props.controls} isWide />
      <div class={styles['commands']}>
        <Show
          when={isWorn()}
          fallback={
            <PushButton isDisabled={isFull()} onPress={() => props.controls.wear(wearBadge(props.slots, props.badge))}>
              {readText('inventory.badges.wearbadge')}
            </PushButton>
          }
        >
          <PushButton onPress={() => props.controls.wear(removeBadge(props.slots, props.badge.code))}>
            {readText('inventory.badges.clearbadge')}
          </PushButton>
        </Show>
      </div>
    </footer>
  );
};
