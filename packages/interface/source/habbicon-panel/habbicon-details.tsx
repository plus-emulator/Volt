import type { Habbicon } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { createPurchaseConfirmation } from '../catalogue-panel/create-purchase.ts';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { describeShortage } from '../describe-shortage.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';

interface HabbiconDetailsProps {
  readonly habbicon: Habbicon;
  readonly title: string;
  readonly controls: HabbiconControls;
}

const STATE_TEXTS: Readonly<Record<Habbicon['state'], string>> = {
  missing: 'You do not have this one yet.',
  claimable: 'You completed the set. This is your reward.',
  owned: 'You own this one.',
  favourite: 'One of your favourites.',
  locked: 'Complete the set to get this one.',
  onlyInSet: 'You cannot buy this one by itself.',
};

export const HabbiconDetails = (props: HabbiconDetailsProps) => {
  const { catalogue, commands, locateImage, purse } = props.controls;
  const purchase = createPurchaseConfirmation(catalogue, { successNotice: 'It is yours now.' });
  const changeFavourite = (isFavourite: boolean): void => commands.changeFavourite(props.habbicon.id, isFavourite);
  return (
    <>
      <p>
        <strong>{props.title}</strong>
        <br />
        {STATE_TEXTS[props.habbicon.state]}
      </p>
      <ButtonRow>
        <Switch>
          <Match when={props.habbicon.state === 'owned'}>
            <PushButton onPress={() => changeFavourite(true)}>Add to favourites</PushButton>
          </Match>
          <Match when={props.habbicon.state === 'favourite'}>
            <PushButton onPress={() => changeFavourite(false)}>Remove from favourites</PushButton>
          </Match>
          <Match when={props.habbicon.state === 'claimable'}>
            <PushButton
              isDisabled={purchase.stage() === 'waiting'}
              onPress={() => purchase.send(() => commands.claim(props.habbicon.id))}
            >
              Claim
            </PushButton>
          </Match>
          <Match when={props.habbicon.state === 'missing'}>
            <PriceTag price={props.habbicon.price} locateImage={locateImage} />
            <ConfirmationButtons
              title="Buy"
              confirmation={purchase}
              onStart={() => purchase.ask(describeShortage(purse, props.habbicon.price))}
              onConfirm={() => purchase.send(() => commands.buy(props.habbicon.id))}
            />
          </Match>
        </Switch>
      </ButtonRow>
      <output>{purchase.notice()}</output>
    </>
  );
};
