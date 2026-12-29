import type { OpenChest } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { NumberField } from '../number-field/number-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { ChestPageProps } from './chest-page-props.ts';
import styles from './chest-panel.module.css';
import { followStarter } from './follow-starter.ts';

interface ChestSize {
  readonly step: number;
  readonly mostUpgrades: number;
}

const SIZES: Readonly<Record<OpenChest['kind'], ChestSize>> = {
  credits: { step: 5000, mostUpgrades: 19 },
  furniture: { step: 1000, mostUpgrades: 9 },
};
const STARTER_CAPACITY = 100;
const PRICE_PER_UPGRADE = 10;

export const ChestCapacity = (props: ChestPageProps) => {
  const isStarter = followStarter(props);
  const [wantedUpgrades, setWantedUpgrades] = createSignal(1);
  const size = () => SIZES[props.chest.kind];
  const mostCapacity = () => (isStarter() ? STARTER_CAPACITY : size().step * (props.settings.level + 1));
  const upgradesLeft = () => (isStarter() ? 0 : size().mostUpgrades - props.settings.level);
  const upgrades = () => Math.min(wantedUpgrades(), upgradesLeft());
  const changeCapacity = (capacity: number): void => {
    const { isLocked, isLockedOnLeaving } = props.settings;
    props.controls.commands.changeSafety(props.chest.furnitureId, { isLocked, isLockedOnLeaving, capacity });
  };
  return (
    <div class={styles['fields']}>
      <NumberField
        title={`How much it may hold, at most ${mostCapacity().toLocaleString()}`}
        least={0}
        most={mostCapacity()}
        value={props.settings.capacity}
        onChange={changeCapacity}
      />
      <p class={styles['text']}>What Wired cannot fit in the chest goes to the owner of the chest.</p>
      <Show when={upgradesLeft() > 0} fallback={<p class={styles['text']}>This chest cannot grow any further.</p>}>
        <div class={styles['amount']}>
          <NumberField
            title={`Upgrades of ${size().step.toLocaleString()} each`}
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
    </div>
  );
};
