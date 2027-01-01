import type { OwnedFurniture, Price } from '@volt/world';
import { type Accessor, createMemo, createSignal, onCleanup } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { DUCKETS } from '../currency.ts';
import { type Confirmation, createConfirmation } from '../create-confirmation.ts';
import { createShortage, type Shortage } from '../catalogue-panel/create-shortage.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createSpin, type Spin } from './create-spin.ts';

const WILD_CLASS = 'wf_act_reset_timers';

type Refusal = 'catalog.alert.recycler.inventory' | 'recycler.alert.privateroom' | 'recycler.alert.trading';

type RecyclerSlots = readonly (OwnedFurniture | undefined)[];

const findIds = (slots: RecyclerSlots): readonly number[] => slots.flatMap((furniture) => furniture?.id ?? []);

const hasWildFurniture = async ({ loadClassName }: BuildingControls, slots: RecyclerSlots): Promise<boolean> => {
  const classNames = await Promise.all(slots.flatMap((furniture) => (furniture ? [loadClassName(furniture)] : [])));
  return classNames.includes(WILD_CLASS);
};

export interface Recycling extends Pick<Spin, 'plan' | 'abort'> {
  readonly confirmation: Confirmation;
  readonly shortage: Shortage;
  readonly price: Price;
  readonly chosen: Accessor<RecyclerSlots>;
  readonly chosenIds: Accessor<ReadonlySet<number>>;
  readonly choose: (furniture: readonly OwnedFurniture[], position?: number) => void;
  readonly refuse: (reason: Refusal) => void;
  readonly putBack: (position: number) => void;
  readonly isSpinning: Accessor<boolean>;
  readonly spin: () => void;
}

export const createRecycling = (
  controls: Pick<HotelControls, 'building' | 'purse' | 'recycler' | 'trade'>,
): Recycling => {
  const { commands, recycler, settings } = controls.recycler;
  const readText = useWindowTexts();
  const { canPay, ...shortage } = createShortage(controls.purse);
  const confirmation = createConfirmation(() => readText('recycler.info.closed'));
  const emptySlots: RecyclerSlots = Array.from({ length: settings.slotCount }, () => undefined);
  const [chosen, setChosen] = createSignal<RecyclerSlots>(emptySlots);
  const chosenIds = createMemo(() => new Set(findIds(chosen())));
  const price = { credits: 0, points: settings.ducketPrice, pointsType: DUCKETS };
  const spin = createSpin(() => confirmation.send(() => commands.recycle(findIds(chosen()))));
  const isSpinning = () => spin.plan() !== undefined;
  const canChange = () => confirmation.stage() === 'choosing' && !isSpinning();
  const refuse = (reason: Refusal): void => confirmation.ask(readText(reason));
  onCleanup(
    recycler.subscribe((change) => {
      if (change.kind !== 'finished') return;
      confirmation.settle(change.isAccepted ? '' : readText('recycler.info.closed'));
      if (change.isAccepted) setChosen(emptySlots);
      commands.requestStatus();
    }),
  );
  return {
    confirmation,
    shortage,
    price,
    chosen,
    chosenIds,
    choose: (furniture, position = chosen().indexOf(undefined)) => {
      if (!canChange() || position < 0) return;
      const wanted = furniture.find(({ canRecycle = false, id }) => canRecycle && !chosenIds().has(id));
      if (wanted) setChosen((slots) => slots.with(position, wanted));
      else confirmation.ask(readText('recycler.alert.non.recyclable'));
    },
    refuse,
    putBack: (position) => {
      if (canChange()) setChosen((slots) => slots.with(position, undefined));
    },
    plan: spin.plan,
    isSpinning,
    spin: () => {
      if (!canChange()) return;
      if (controls.trade.trade.ownSide) refuse('recycler.alert.trading');
      else if (canPay(price)) void spin.start(hasWildFurniture(controls.building, chosen()));
    },
    abort: spin.abort,
  };
};
