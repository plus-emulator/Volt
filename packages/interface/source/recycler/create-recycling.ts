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

export interface Recycling {
  readonly confirmation: Confirmation;
  readonly price: Price;
  readonly chosen: Accessor<readonly OwnedFurniture[]>;
  readonly choose: (stack: FurnitureStack) => void;
  readonly putBack: (furnitureId: number) => void;
  readonly ask: () => void;
}

export const createRecycling = ({ purse, recycling }: CatalogueControls): Recycling => {
  const { commands, recycler, settings } = recycling;
  const confirmation = createConfirmation(SILENCE_NOTICE);
  const [chosen, setChosen] = createSignal<readonly OwnedFurniture[]>([]);
  const price = { credits: 0, points: settings.ducketPrice, pointsType: DUCKETS };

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
      if (confirmation.stage() !== 'choosing') return;
      setChosen((furniture) => (furniture.length < settings.slotCount ? [...furniture, top] : furniture));
    },
    putBack: (furnitureId) => {
      if (confirmation.stage() !== 'choosing') return;
      setChosen((furniture) => furniture.filter(({ id }) => id !== furnitureId));
    },
    ask: () => {
      const refusal = describeShortage(purse, price);
      if (refusal === '') confirmation.send(() => commands.recycle(chosen().map(({ id }) => id)));
      else confirmation.ask(refusal);
    },
  };
};
