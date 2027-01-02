import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import { createConfirmation } from '../create-confirmation.ts';
import { describePetNameRefusal } from '../describe-pet-name-refusal.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createPurchase, describePurchaseRefusal, type OngoingPurchase } from '../purchase/create-purchase.ts';
import styles from './pet-order.module.css';
import { PageText } from '../page-text/page-text.tsx';
import { PurchaseFooter } from '../purchase/purchase-footer.tsx';
import type { OfferPainting } from '../purchase/purchase-question.tsx';
import { ShortageCard } from '../purchase/shortage-card.tsx';

const LONGEST_NAME = 15;

interface PetPurchaseBarProps {
  readonly nameTitle: string | undefined;
  readonly typeName: string;
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: Pick<HotelControls, 'announcements' | 'catalogue' | 'links' | 'locateImage' | 'purse'>;
  readonly appearance: string;
  readonly paint: OfferPainting;
}

const createNaming = (props: PetPurchaseBarProps, purchase: OngoingPurchase) => {
  const readText = useWindowTexts();
  const [name, setName] = createSignal('');
  const nameCheck = createConfirmation(() => describePurchaseRefusal(readText, 'unavailable'));
  const isChecking = () => nameCheck.stage() === 'waiting';
  onCleanup(
    props.controls.catalogue.catalogue.subscribe((change) => {
      if (change.kind !== 'petNameChecked' || !isChecking()) return;
      nameCheck.settle(change.refusal ? describePetNameRefusal(readText, change.refusal) : '');
      if (!change.refusal) purchase.start(1);
    }),
  );
  return {
    name,
    isChecking,
    rename: (newName: string): void => {
      setName(newName);
      if (purchase.stage() === 'confirming') purchase.cancel();
    },
    cancel: (): void => {
      nameCheck.cancel();
      purchase.cancel();
    },
    check: (): void => {
      if (name() === '') nameCheck.ask(readText('catalog.alert.petname.empty'));
      else nameCheck.send(() => props.controls.catalogue.commands.checkPetName(name()));
    },
    notice: (): string => nameCheck.notice() || purchase.notice(),
  };
};

export const PetPurchaseBar = (props: PetPurchaseBarProps) => {
  const readText = useWindowTexts();
  const purchase = createPurchase(props.controls, () => ({ pageId: props.page.id, offer: props.offer }));
  const { cancel, check, isChecking, name, notice, rename } = createNaming(props, purchase);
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
        purchase={{ ...purchase, cancel }}
        notice={notice()}
        summary={{ title: `${name()} (${props.typeName})`, price: props.offer, paint: props.paint }}
        canStart={!isChecking()}
        isStretched
        locateImage={props.controls.locateImage}
        onStart={check}
        onConfirm={() => purchase.confirm({ quantity: 1, request: `${name()}\n${props.appearance}` })}
      />
      <ShortageCard purchase={purchase} links={props.controls.links} />
    </>
  );
};
