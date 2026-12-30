import { createSignal, Show } from 'solid-js';
import { NumberField } from '../number-field/number-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { ChestPageProps } from './chest-page-props.ts';
import styles from './chest-panel.module.css';
import { followCapacity } from './follow-capacity.ts';

const PRICE_PER_UPGRADE = 10;

export const ChestUpgrade = (props: ChestPageProps) => {
  const readText = useWindowTexts();
  const { most, step, upgradesLeft } = followCapacity(props);
  const [wantedUpgrades, setWantedUpgrades] = createSignal(1);
  const upgrades = () => Math.min(wantedUpgrades(), upgradesLeft());
  const extra = () => upgrades() * step();
  return (
    <Show
      when={upgradesLeft() > 0}
      fallback={<p class={styles['text']}>{readText('wiredchests.upgrade.error.reason.at_capacity')}</p>}
    >
      <div class={styles['fields']}>
        <strong>{readText('wiredchests.upgrade.capacity.extra', { purchase_capacity: extra() })}</strong>
        <span>{readText('wiredchests.upgrade.capacity.current', { current_capacity: most() })}</span>
        <span>{readText('wiredchests.upgrade.capacity.new', { new_capacity: most() + extra() })}</span>
        <NumberField
          title={readText('wiredchests.upgrade.capacity.amount')}
          least={1}
          most={upgradesLeft()}
          value={upgrades()}
          onChange={setWantedUpgrades}
        />
        <PushButton isMainAction onPress={() => props.controls.commands.upgrade(props.chest.furnitureId, upgrades())}>
          Buy for {upgrades() * PRICE_PER_UPGRADE} credits and {upgrades() * PRICE_PER_UPGRADE} diamonds
        </PushButton>
      </div>
    </Show>
  );
};
