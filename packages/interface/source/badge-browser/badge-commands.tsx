import { type Badge, type BadgeSlots, removeBadge, wearBadge } from '@volt/world';
import { Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { BadgeDetails } from '../badge-details/badge-details.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './badge-commands.module.css';

interface BadgeCommandsProps {
  readonly badge: Badge | undefined;
  readonly slots: BadgeSlots;
  readonly controls: BadgeControls;
}

export const BadgeCommands = (props: BadgeCommandsProps) => {
  const readText = useWindowTexts();
  const isWorn = () => props.slots.some((worn) => worn && worn.code === props.badge?.code);
  const canWear = () => props.badge !== undefined && props.slots.includes(undefined);
  const wear = (change: (slots: BadgeSlots, badge: Badge) => BadgeSlots): void => {
    if (props.badge) props.controls.commands.wear(change(props.slots, props.badge));
  };
  return (
    <footer class={styles['footer']}>
      <Show when={props.badge}>
        {(badge) => (
          <>
            <img class={styles['picture']} src={props.controls.locateBadge(badge().code)} alt="" decoding="async" />
            <BadgeDetails badge={badge()} controls={props.controls} isWide />
          </>
        )}
      </Show>
      <div class={styles['commands']}>
        <Show
          when={isWorn()}
          fallback={
            <PushButton isDisabled={!canWear()} onPress={() => wear(wearBadge)}>
              {readText('inventory.badges.wearbadge')}
            </PushButton>
          }
        >
          <PushButton onPress={() => wear((slots, { code }) => removeBadge(slots, code))}>
            {readText('inventory.badges.clearbadge')}
          </PushButton>
        </Show>
      </div>
    </footer>
  );
};
