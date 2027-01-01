import { createSignal, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { readPlainText } from '../read-plain-text.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './chest-footer.module.css';
import type { ChestPageProps } from './chest-page-props.ts';

export const ChestLock = (props: ChestPageProps) => {
  const readText = useWindowTexts();
  const [isAsking, setIsAsking] = createSignal(false);
  const readQuestion = (part: 'desc' | 'title'): string =>
    readPlainText(readText(`wiredchests.${props.settings.isLocked ? 'unlock' : 'lock'}.confirm.${part}`));
  const change = (safety: { readonly isLocked?: boolean; readonly isLockedOnLeaving?: boolean }): void => {
    const { capacity, isLocked, isLockedOnLeaving } = props.settings;
    props.controls.wiredChests.commands.changeSafety(props.chest.furnitureId, {
      capacity,
      isLocked,
      isLockedOnLeaving,
      ...safety,
    });
  };
  const toggle = (): void => {
    if (props.settings.isLocked || !props.rights.canManage) setIsAsking(true);
    else change({ isLocked: true });
  };
  return (
    <div class={[styles['options'], styles['locking']]}>
      <CheckField
        title={readText('wiredchests.lock_chest')}
        isChecked={props.settings.isLocked}
        isDisabled={!props.rights.canLock}
        onChange={toggle}
      />
      <CheckField
        title={readText('wiredchests.auto_lock_chest')}
        isChecked={props.settings.isLockedOnLeaving}
        isDisabled={!props.rights.canManage}
        onChange={(isLockedOnLeaving) => change({ isLockedOnLeaving })}
      />
      <Show when={isAsking()}>
        <ConfirmationCard
          question={readQuestion('title')}
          consequence={readQuestion('desc')}
          confirmTitle={readText('generic.ok')}
          onConfirm={() => change({ isLocked: !props.settings.isLocked })}
          onClose={() => setIsAsking(false)}
        />
      </Show>
    </div>
  );
};
