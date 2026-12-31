import { onSettled, Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import type { FurniturePainterLoader } from '../furniture-painter.ts';
import { StackCell } from '../inventory-panel/stack-grid.tsx';
import { LimitedPlaque } from '../limited-plaque/limited-plaque.tsx';
import { paintFurniture } from '../paint-furniture.ts';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import type { HoveredStack } from './create-hovered-stack.ts';
import styles from './offered-stack.module.css';

interface OfferedStackCardProps {
  readonly stack: FurnitureStack;
  readonly describe: FurnitureDescriber;
  readonly loadFurniturePainter: FurniturePainterLoader;
}

interface OfferedStackProps extends OfferedStackCardProps {
  readonly hovered: HoveredStack;
  readonly onWithdraw?: ((furnitureId: number) => void) | undefined;
}

const TOWARDS_VIEWER = 4;

const OfferedStackCard = (props: OfferedStackCardProps) => {
  let card: HTMLElement | undefined;
  onSettled(() => card?.showPopover());
  return (
    <aside
      ref={(element) => {
        card = element;
      }}
      class={styles['card']}
      popover="manual"
    >
      <strong class={styles['name']}>{props.describe(props.stack.top).title}</strong>
      <span class={styles['picture']}>
        <LoadedImage
          source={props.stack.top}
          load={(furniture) => paintFurniture(props.loadFurniturePainter, furniture, TOWARDS_VIEWER)}
        />
      </span>
      <Show when={props.stack.top.limitedEdition}>
        {(edition) => (
          <span class={styles['plaque']}>
            <LimitedPlaque edition={edition()} />
          </span>
        )}
      </Show>
    </aside>
  );
};

export const OfferedStack = (props: OfferedStackProps) => (
  <div
    class={styles['place']}
    onPointerEnter={({ pointerType }) => {
      if (pointerType === 'mouse') props.hovered.enter(props.stack.key);
    }}
    onPointerLeave={props.hovered.leave}
  >
    <StackCell
      stack={props.stack}
      selectedKey={undefined}
      hasCard
      describe={props.describe}
      onSelect={({ top }) => props.onWithdraw?.(top.id)}
    />
    <Show when={props.hovered.key() === props.stack.key}>
      <OfferedStackCard {...props} />
    </Show>
  </div>
);
