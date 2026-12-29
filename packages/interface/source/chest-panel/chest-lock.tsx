import { createSignal, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { ChestPageProps } from './chest-page-props.ts';
import styles from './chest-panel.module.css';

const UNLOCK_WARNING =
  'Wired and everyone who may change Wired can then use what is inside. Leave it locked if you do not use it with Wired.';
const LOCK_WARNING = 'Only the owner of this chest can unlock it again.';

export const ChestLock = (props: ChestPageProps) => {
  const [isAsking, setIsAsking] = createSignal(false);
  const title = () => (props.settings.isLocked ? 'Unlock' : 'Lock');
  const needsQuestion = () => props.settings.isLocked || !props.rights.canManage;
  const change = (safety: { readonly isLocked?: boolean; readonly isLockedOnLeaving?: boolean }): void => {
    const { capacity, isLocked, isLockedOnLeaving } = props.settings;
    props.controls.commands.changeSafety(props.chest.furnitureId, { capacity, isLocked, isLockedOnLeaving, ...safety });
  };
  const toggle = (): void => {
    if (needsQuestion()) setIsAsking(true);
    else change({ isLocked: true });
  };
  return (
    <div class={styles['lock']}>
      <span class={styles['name']}>{props.settings.isLocked ? 'Locked for Wired' : 'Open for Wired'}</span>
      <Show when={props.rights.canLock}>
        <PushButton onPress={toggle}>{title()}</PushButton>
      </Show>
      <Show when={isAsking()}>
        <ConfirmationCard
          question={`${title()} this chest?`}
          consequence={props.settings.isLocked ? UNLOCK_WARNING : LOCK_WARNING}
          confirmTitle={title()}
          onConfirm={() => change({ isLocked: !props.settings.isLocked })}
          onClose={() => setIsAsking(false)}
        />
      </Show>
      <Show when={props.rights.canManage}>
        <CheckField
          title="Lock it when I leave the room"
          isChecked={props.settings.isLockedOnLeaving}
          onChange={(isLockedOnLeaving) => change({ isLockedOnLeaving })}
        />
      </Show>
    </div>
  );
};
