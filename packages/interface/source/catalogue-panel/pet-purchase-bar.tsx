import type { CatalogueOffer, CataloguePage, PetNameRefusal } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { TextField } from '../text-field/text-field.tsx';
import { createPurchase } from './create-purchase.ts';
import { PurchaseFooter } from './purchase-footer.tsx';

interface PetPurchaseBarProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
  readonly appearance: string;
}

const NAME_REFUSALS: Readonly<Record<PetNameRefusal['reason'], (detail: string) => string>> = {
  tooLong: (longest) => `This name is too long. Use at most ${longest} letters.`,
  tooShort: (shortest) => `This name is too short. Use at least ${shortest} letters.`,
  forbiddenCharacters: () => 'Use only letters and digits in the name.',
  forbiddenWords: () => 'The hotel does not allow this name.',
};

export const PetPurchaseBar = (props: PetPurchaseBarProps) => {
  const { catalogue, checkPetName, locateImage } = props.controls;
  const purchase = createPurchase(props.controls, { pageId: props.page.id, offer: props.offer });
  const [name, setName] = createSignal('');
  const [refusal, setRefusal] = createSignal<PetNameRefusal>();
  const rename = (newName: string): void => {
    setName(newName);
    if (purchase.stage() === 'confirming') purchase.cancel();
  };
  const notice = () => {
    const refused = refusal();
    return refused ? NAME_REFUSALS[refused.reason](refused.detail) : purchase.notice();
  };
  onCleanup(
    catalogue.subscribe((change) => {
      if (change.kind !== 'petNameChecked') return;
      setRefusal(change.refusal);
      if (!change.refusal) purchase.start(1);
    }),
  );
  return (
    <PurchaseFooter
      purchase={purchase}
      notice={notice()}
      price={props.offer}
      canStart={name() !== ''}
      locateImage={locateImage}
      onStart={() => checkPetName(name())}
      onConfirm={() => purchase.confirm({ quantity: 1, request: `${name()}\n${props.appearance}` })}
    >
      <TextField type="text" label="Name of your pet" text={name()} onInput={rename} />
    </PurchaseFooter>
  );
};
