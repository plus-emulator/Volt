import { Show } from 'solid-js';
import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ChestCapacity } from './chest-capacity.tsx';
import styles from './chest-footer.module.css';
import { ChestGuide } from './chest-guide.tsx';
import { ChestLock } from './chest-lock.tsx';
import type { ChestPageProps } from './chest-page-props.ts';
import type { ChestWindow } from './open-chest-window.tsx';

interface ChestFooterProps extends ChestPageProps {
  readonly onOpen: (name: ChestWindow) => void;
}

export const ChestFooter = (props: ChestFooterProps) => {
  const readText = useWindowTexts();
  return (
    <footer class={styles['footer']}>
      <Show when={props.canInspect}>
        <Show when={props.settings.isWired}>
          <ChestGuide links={props.controls.links} />
          <ChestLock {...props} />
        </Show>
        <ChestCapacity {...props} onUpgrade={() => props.onOpen('upgrade')} />
      </Show>
      <div class={styles['buttons']}>
        <Show when={props.canInspect}>
          <ConfirmedButton
            title={readText('wiredchests.withdraw_all')}
            isDisabled={!props.rights.canWithdraw || props.settings.amount === 0}
            question={readText('wiredchests.withdraw_all.confirm.title')}
            consequence={readText('wiredchests.withdraw_all.confirm.desc')}
            onConfirm={() => props.controls.wiredChests.commands.empty(props.chest.furnitureId)}
          />
        </Show>
        <PushButton
          isDisabled={!props.rights.canDeposit}
          onPress={() => props.controls.wiredChests.commands.startDeposit(props.chest.furnitureId)}
        >
          {readText(props.canInspect ? 'wiredchests.start_deposit' : 'wiredchests.donate')}
        </PushButton>
        <Show
          when={props.canInspect}
          fallback={
            <span class={styles['used']}>
              {readText('wiredchests.space_used', { count: props.settings.amount, total: props.settings.capacity })}
            </span>
          }
        >
          <span class={styles['end']}>
            <PushButton onPress={() => props.onOpen('log')}>{readText('wiredchests.view_logs')}</PushButton>
          </span>
        </Show>
      </div>
    </footer>
  );
};
