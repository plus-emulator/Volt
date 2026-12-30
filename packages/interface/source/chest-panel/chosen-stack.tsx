import { findFurnitureType, type FurnitureType } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FurnitureDescriber } from '../building-controls.ts';
import type { FurniturePainterLoader } from '../furniture-painter.ts';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import styles from './stored-furniture.module.css';
import { WithdrawField } from './withdraw-field.tsx';

interface ChosenStackProps {
  readonly stack: FurnitureStack | undefined;
  readonly describe: FurnitureDescriber;
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly canWithdraw: boolean;
  readonly onWithdraw: (type: FurnitureType, amount: number) => void;
}

const FRONT_ROTATION = 2;

export const ChosenStack = (props: ChosenStackProps) => {
  const [wanted, setWanted] = createSignal(1);
  return (
    <div class={styles['chosen']}>
      <div class={styles['preview']}>
        <Show when={props.stack} fallback={<ArtIcon name="chest-empty" title="" />}>
          {(stack) => (
            <>
              <strong class={styles['name']}>{props.describe(stack().top).title}</strong>
              <div class={styles['picture']}>
                <LoadedImage
                  source={stack().top}
                  load={async (top) => (await props.loadFurniturePainter(top))?.paint(FRONT_ROTATION, top.state)}
                />
              </div>
            </>
          )}
        </Show>
      </div>
      <WithdrawField
        wanted={wanted()}
        most={props.stack?.furniture.length ?? 0}
        canWithdraw={props.canWithdraw}
        onChange={setWanted}
        onWithdraw={(amount) => {
          if (props.stack) props.onWithdraw(findFurnitureType(props.stack.top), amount);
        }}
      />
    </div>
  );
};
