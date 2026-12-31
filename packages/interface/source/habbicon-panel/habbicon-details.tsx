import type { Habbicon } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { createPurchaseConfirmation } from '../catalogue-panel/create-purchase.ts';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { describeShortage } from '../describe-shortage.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface HabbiconDetailsProps {
  readonly habbicon: Habbicon;
  readonly title: string;
  readonly controls: HabbiconControls;
}

const STATE_KEYS = {
  missing: 'habbicon.popup.desc.not_owned',
  claimable: undefined,
  owned: 'generic.owned',
  favourite: 'generic.owned',
  locked: 'habbicon.popup.desc.locked',
  onlyInSet: 'habbicon.popup.desc.not_owned',
} as const satisfies Record<Habbicon['state'], string | undefined>;

export const HabbiconDetails = (props: HabbiconDetailsProps) => {
  const readText = useWindowTexts();
  const { catalogue, commands, locateImage, purse } = props.controls;
  const purchase = createPurchaseConfirmation(catalogue, { successNotice: 'It is yours now.' });
  const stateKey = () => STATE_KEYS[props.habbicon.state];
  const changeFavourite = (isFavourite: boolean): void => commands.changeFavourite(props.habbicon.id, isFavourite);
  return (
    <>
      <p>
        <strong>{props.title}</strong>
        <Show when={stateKey()}>
          {(key) => (
            <>
              <br />
              {readText(key())}
            </>
          )}
        </Show>
      </p>
      <ButtonRow>
        <Switch>
          <Match when={props.habbicon.state === 'owned'}>
            <PushButton onPress={() => changeFavourite(true)}>{readText('habbicon.favourite.add')}</PushButton>
          </Match>
          <Match when={props.habbicon.state === 'favourite'}>
            <PushButton onPress={() => changeFavourite(false)}>{readText('habbicon.favourite.remove')}</PushButton>
          </Match>
          <Match when={props.habbicon.state === 'claimable'}>
            <PushButton
              isDisabled={purchase.stage() === 'waiting'}
              onPress={() => purchase.send(() => commands.claim(props.habbicon.id))}
            >
              {readText('habbicon_reward.claim')}
            </PushButton>
          </Match>
          <Match when={props.habbicon.state === 'missing'}>
            <PriceTag price={props.habbicon.price} locateImage={locateImage} />
            <ConfirmationButtons
              title={readText('generic.buy')}
              confirmation={purchase}
              onStart={() => purchase.ask(describeShortage(readText, purse, props.habbicon.price))}
              onConfirm={() => purchase.send(() => commands.buy(props.habbicon.id))}
            />
          </Match>
        </Switch>
      </ButtonRow>
      <output>{purchase.notice()}</output>
    </>
  );
};
