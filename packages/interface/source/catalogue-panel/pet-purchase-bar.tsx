import type { CatalogueOffer, CataloguePage, PetNameRefusal } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { describePetNameRefusal } from '../describe-pet-name-refusal.ts';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createPurchase } from './create-purchase.ts';
import styles from './pet-order.module.css';
import { PurchaseFooter } from './purchase-footer.tsx';
import { ShortageCard } from './shortage-card.tsx';

const LONGEST_NAME = 15;

interface PetPurchaseBarProps {
  readonly typeName: string;
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
  readonly appearance: string;
}

export const PetPurchaseBar = (props: PetPurchaseBarProps) => {
  const readText = useWindowTexts();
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
    return refused ? describePetNameRefusal(readText, refused) : purchase.notice();
  };
  onCleanup(
    catalogue.subscribe((change) => {
      if (change.kind !== 'petNameChecked') return;
      setRefusal(change.refusal);
      if (!change.refusal) purchase.start(1);
    }),
  );
  return (
    <>
      <label class={styles['name']}>
        Name your {props.typeName.toLowerCase()}:
        <TextField type="text" label="Name of your pet" longestText={LONGEST_NAME} text={name()} onInput={rename} />
      </label>
      <PurchaseFooter
        purchase={purchase}
        notice={notice()}
        summary={{ title: `${name()} (${props.typeName})`, price: props.offer }}
        canStart={name() !== ''}
        isStretched
        locateImage={locateImage}
        onStart={() => checkPetName(name())}
        onConfirm={() => purchase.confirm({ quantity: 1, request: `${name()}\n${props.appearance}` })}
      />
      <ShortageCard purchase={purchase} />
    </>
  );
};
