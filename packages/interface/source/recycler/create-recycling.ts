import type { OwnedFurniture, Price } from '@volt/world';
import { type Accessor, createSignal, onCleanup } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { type Confirmation, createConfirmation } from '../create-confirmation.ts';
import { describeShortage } from '../describe-shortage.ts';
import type { FurnitureStack } from '../stack-furniture.ts';

const DUCKETS = 0;
const RECYCLED_NOTICE = 'A box with your prize is in your inventory. Place it in a room to open it.';
const REFUSAL_NOTICE = 'The recycler did not take this. Be in a room and do not trade while you recycle.';
const SILENCE_NOTICE = 'The recycler did not answer.';
const SPIN_MILLISECONDS = 3_400;

export interface Recycling {
  readonly confirmation: Confirmation;
  readonly price: Price;
  readonly chosen: Accessor<readonly OwnedFurniture[]>;
  readonly choose: (stack: FurnitureStack) => void;
  readonly putBack: (furnitureId: number) => void;
  readonly isSpinning: Accessor<boolean>;
  readonly spin: () => void;
  readonly abort: () => void;
}

const createSpin = (finish: () => void) => {
  const [isSpinning, setIsSpinning] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const abort = (): void => {
    clearTimeout(timer);
    setIsSpinning(false);
  };
  onCleanup(() => clearTimeout(timer));
  return {
    isSpinning,
    abort,
    start: () => {
      setIsSpinning(true);
      timer = setTimeout(() => {
        setIsSpinning(false);
        finish();
      }, SPIN_MILLISECONDS);
    },
  };
};

export const createRecycling = ({ purse, recycling }: CatalogueControls): Recycling => {
  const { commands, recycler, settings } = recycling;
  const confirmation = createConfirmation(SILENCE_NOTICE);
  const [chosen, setChosen] = createSignal<readonly OwnedFurniture[]>([]);
  const price = { credits: 0, points: settings.ducketPrice, pointsType: DUCKETS };
  const spin = createSpin(() => confirmation.send(() => commands.recycle(chosen().map(({ id }) => id))));
  const canChange = () => confirmation.stage() === 'choosing' && !spin.isSpinning();
  onCleanup(
    recycler.subscribe((change) => {
      if (change.kind !== 'finished') return;
      confirmation.settle(change.isAccepted ? RECYCLED_NOTICE : REFUSAL_NOTICE);
      if (change.isAccepted) setChosen([]);
      commands.requestStatus();
    }),
  );
  return {
    confirmation,
    price,
    chosen,
    choose: ({ top }) => {
      if (!canChange()) return;
      setChosen((furniture) => (furniture.length < settings.slotCount ? [...furniture, top] : furniture));
    },
    putBack: (furnitureId) => {
      if (!canChange()) return;
      setChosen((furniture) => furniture.filter(({ id }) => id !== furnitureId));
    },
    isSpinning: spin.isSpinning,
    spin: () => {
      if (!canChange()) return;
      const refusal = describeShortage(purse, price);
      confirmation.cancel();
      if (refusal === '') spin.start();
      else confirmation.ask(refusal);
    },
    abort: spin.abort,
  };
};
