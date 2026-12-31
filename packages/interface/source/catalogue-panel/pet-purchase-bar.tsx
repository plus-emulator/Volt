import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { describePetNameRefusal } from '../describe-pet-name-refusal.ts';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createPurchase, type OngoingPurchase } from './create-purchase.ts';
import styles from './pet-order.module.css';
import { PageText } from './page-text.tsx';
import { PurchaseFooter } from './purchase-footer.tsx';
import type { OfferPainting } from './purchase-question.tsx';
import { ShortageCard } from './shortage-card.tsx';

const LONGEST_NAME = 15;

interface PetPurchaseBarProps {
  readonly nameTitle: string | undefined;
  readonly typeName: string;
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
  readonly appearance: string;
  readonly paint: OfferPainting;
}

const createNaming = (props: PetPurchaseBarProps, purchase: OngoingPurchase) => {
  const readText = useWindowTexts();
  const [name, setName] = createSignal('');
  const [refusal, setRefusal] = createSignal('');
  onCleanup(
    props.controls.catalogue.subscribe((change) => {
      if (change.kind !== 'petNameChecked') return;
      setRefusal(change.refusal ? describePetNameRefusal(readText, change.refusal) : '');
      if (!change.refusal) purchase.start(1);
    }),
  );
  return {
    name,
    rename: (newName: string): void => {
      setName(newName);
      if (purchase.stage() === 'confirming') purchase.cancel();
    },
    cancel: (): void => {
      setRefusal('');
      purchase.cancel();
    },
    check: (): void => {
      if (name() === '') setRefusal(readText('catalog.alert.petname.empty'));
      else props.controls.checkPetName(name());
    },
    notice: (): string => refusal() || purchase.notice(),
  };
};

export const PetPurchaseBar = (props: PetPurchaseBarProps) => {
  const readText = useWindowTexts();
  const purchase = createPurchase(props.controls, () => ({ pageId: props.page.id, offer: props.offer }));
  const { cancel, check, name, notice, rename } = createNaming(props, purchase);
  return (
    <>
      <div class={styles['name']}>
        <span>
          <PageText markup={props.nameTitle} links={props.controls.links} />
        </span>
        <TextField
          type="text"
          label={readText('catalog.pets.give_name')}
          hint=""
          longestText={LONGEST_NAME}
          text={name()}
          onInput={rename}
        />
      </div>
      <PurchaseFooter
        purchase={{ stage: purchase.stage, cancel }}
        notice={notice()}
        summary={{ title: `${name()} (${props.typeName})`, price: props.offer, paint: props.paint }}
        canStart
        isStretched
        locateImage={props.controls.locateImage}
        onStart={check}
        onConfirm={() => purchase.confirm({ quantity: 1, request: `${name()}\n${props.appearance}` })}
      />
      <ShortageCard purchase={purchase} links={props.controls.links} />
    </>
  );
};
