import type { HabbiconSet } from '@volt/world';
import { ButtonRow } from '../button-row/button-row.tsx';
import { createPurchaseConfirmation } from '../catalogue-panel/create-purchase.ts';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { describeShortage } from '../describe-shortage.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';

interface SetPurchaseProps {
  readonly set: HabbiconSet;
  readonly controls: HabbiconControls;
}

export const SetPurchase = (props: SetPurchaseProps) => {
  const { catalogue, commands, locateImage, purse } = props.controls;
  const purchase = createPurchaseConfirmation(catalogue, { successNotice: 'The set is yours now.' });
  return (
    <>
      <ButtonRow>
        <PriceTag price={props.set.price} locateImage={locateImage} />
        <ConfirmationButtons
          title="Buy the whole set"
          confirmation={purchase}
          onStart={() => purchase.ask(describeShortage(purse, props.set.price))}
          onConfirm={() => purchase.send(() => commands.buySet(props.set.id))}
        />
      </ButtonRow>
      <output>{purchase.notice()}</output>
    </>
  );
};
