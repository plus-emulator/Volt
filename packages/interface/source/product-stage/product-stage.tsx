import type { GroupLook } from '@volt/world';
import { createEffect, createMemo, createSignal, onCleanup, Show } from 'solid-js';
import type {
  ProductPreview,
  ProductPreviewOpener,
  ProductTurns,
  StagedProduct,
  TurnStep,
} from '../product-preview.ts';
import { PlayerButtons } from './player-buttons.tsx';
import { StageTurns } from './stage-turns.tsx';
import styles from './product-stage.module.css';

interface ProductStageProps {
  readonly product: StagedProduct;
  readonly groupLook: GroupLook | undefined;
  readonly canTurn: boolean;
  readonly isRaised?: boolean;
  readonly isWithoutWalls?: boolean;
  readonly openPreview: ProductPreviewOpener;
  readonly onPull?: (() => void) | undefined;
}

const isSameProduct = (first: StagedProduct, second: StagedProduct): boolean =>
  first.kind === second.kind && first.typeId === second.typeId && first.variant === second.variant;

const LOOK_FIELDS: readonly (keyof GroupLook)[] = ['id', 'badge', 'firstColor', 'secondColor'];

const isSameLook = (first: GroupLook | undefined, second: GroupLook | undefined): boolean =>
  LOOK_FIELDS.every((field) => first?.[field] === second?.[field]);

type PlayerView = 'arrived' | 'wide' | 'close';

export const ProductStage = (props: ProductStageProps) => {
  let preview: Promise<ProductPreview> | undefined;
  const [view, setView] = createSignal<PlayerView>();
  const [turns, setTurns] = createSignal<ProductTurns>('none');
  const shownProduct = createMemo(() => props.product, { equals: isSameProduct });
  const shownLook = createMemo(() => props.groupLook, { equals: isSameLook });
  const present = async (
    product: StagedProduct,
    groupLook: GroupLook | undefined,
    isRaised: boolean,
  ): Promise<void> => {
    const isPlayer = await (await preview)?.show(product, {
      groupLook,
      isRaised,
      isWithoutWalls: props.isWithoutWalls ?? false,
    });
    if (product === shownProduct()) setView((shown) => (isPlayer ? (shown ?? 'arrived') : undefined));
  };
  createEffect(
    () => ({ product: shownProduct(), groupLook: shownLook(), isRaised: props.isRaised ?? false }),
    ({ groupLook, isRaised, product }) => void present(product, groupLook, isRaised),
  );
  onCleanup(() => void preview?.then(({ close }) => close()));
  const turn = (step: TurnStep): void => void preview?.then((shown) => shown.turn(step));
  const zoom = (): void => {
    setView((shown) => (shown === 'wide' ? 'close' : 'wide'));
  };
  return (
    <div class={styles['frame']} data-part="stage" data-view={props.canTurn ? view() : undefined}>
      <div
        ref={(stage) => {
          preview = props.openPreview(stage, setTurns);
        }}
        class={styles['stage']}
        onPointerLeave={({ currentTarget, pointerType }) => {
          if (pointerType === 'mouse' && currentTarget.matches(':active')) props.onPull?.();
        }}
      />
      <Show when={props.canTurn && turns() !== 'none'}>
        <StageTurns isBlocked={turns() === 'blocked'} onTurn={turn} />
        <Show when={view()}>
          <PlayerButtons onZoom={zoom} onPose={() => void preview?.then(({ changePose }) => changePose())} />
        </Show>
      </Show>
    </div>
  );
};
