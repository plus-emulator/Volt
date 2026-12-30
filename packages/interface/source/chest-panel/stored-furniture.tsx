import { findFurnitureType, type FurnitureType, type Inventory } from '@volt/world';
import { createSignal, Loading, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { FurnitureBrowser } from '../inventory-panel/furniture-browser.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import styles from './chest-panel.module.css';

interface StoredFurnitureProps {
  readonly stored: Inventory;
  readonly building: Pick<BuildingControls, 'loadDescriber' | 'loadDescriptions'>;
  readonly canWithdraw: boolean;
  readonly onWithdraw: (type: FurnitureType, amount: number) => void;
}

const requestNothing = (): void => undefined;

export const StoredFurniture = (props: StoredFurnitureProps) => {
  const [wanted, setWanted] = createSignal(1);
  const withdraw = ({ furniture, top }: FurnitureStack): void => {
    if (props.canWithdraw) props.onWithdraw(findFurnitureType(top), Math.min(wanted(), furniture.length));
  };
  return (
    <Loading fallback={<p class={styles['text']}>Loading the furniture…</p>}>
      <FurnitureBrowser
        building={{
          inventory: props.stored,
          loadDescriber: props.building.loadDescriber,
          loadDescriptions: props.building.loadDescriptions,
          requestInventory: requestNothing,
        }}
        onChoose={withdraw}
      >
        {(stack) => (
          <Show when={props.canWithdraw}>
            <NumberField
              title="How many"
              least={1}
              most={stack().furniture.length}
              value={Math.min(wanted(), stack().furniture.length)}
              onChange={setWanted}
            />
            <PushButton onPress={() => withdraw(stack())}>Take out</PushButton>
          </Show>
        )}
      </FurnitureBrowser>
    </Loading>
  );
};
