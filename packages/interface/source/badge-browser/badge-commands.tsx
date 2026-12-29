import { type Badge, type BadgeSlots, moveBadge, removeBadge, wearBadge } from '@volt/world';
import { Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { BadgeDetails } from '../badge-details/badge-details.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './badge-commands.module.css';

interface BadgeCommandsProps {
  readonly badge: Badge;
  readonly slots: BadgeSlots;
  readonly controls: BadgeControls;
}

export const BadgeCommands = (props: BadgeCommandsProps) => {
  const slot = () => props.slots.findIndex((worn) => worn?.code === props.badge.code);
  const isFull = () => !props.slots.includes(undefined);
  const move = (step: number): void => props.controls.wear(moveBadge(props.slots, slot(), slot() + step));
  return (
    <footer class={styles['footer']}>
      <img class={styles['picture']} src={props.controls.locateBadge(props.badge.code)} alt="" decoding="async" />
      <BadgeDetails badge={props.badge} controls={props.controls} />
      <div class={styles['commands']}>
        <Show
          when={slot() !== -1}
          fallback={
            <PushButton isDisabled={isFull()} onPress={() => props.controls.wear(wearBadge(props.slots, props.badge))}>
              {isFull() ? 'Clear a badge first' : 'Wear badge'}
            </PushButton>
          }
        >
          <PushButton label="Move left" isDisabled={slot() === 0} onPress={() => move(-1)}>
            ←
          </PushButton>
          <PushButton label="Move right" isDisabled={slot() === props.slots.length - 1} onPress={() => move(1)}>
            →
          </PushButton>
          <PushButton onPress={() => props.controls.wear(removeBadge(props.slots, props.badge.code))}>
            Clear badge
          </PushButton>
        </Show>
      </div>
    </footer>
  );
};
