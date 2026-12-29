import { type PluginApi, PushButton, type RewardDescriber } from '@volt/plugin-api';
import { Match, Switch } from 'solid-js';
import type { SeasonMessage, StateMessage } from '../generated/messages.ts';
import { PriceImage } from '../price-image/price-image.tsx';
import type { SeasonPass } from '../season-pass.ts';

interface GoldOfferProps {
  readonly season: SeasonMessage;
  readonly progress: StateMessage;
  readonly pass: SeasonPass;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
}

export const GoldOffer = (props: GoldOfferProps) => (
  <Switch fallback={<strong>{props.hotel.text('gold.none')}</strong>}>
    <Match when={props.progress.goldPass}>
      <strong>★ {props.hotel.text('gold.active')}</strong>
    </Match>
    <Match when={props.season.goldPass.amount > 0}>
      <PushButton isDisabled={props.pass.isBusy()} onPress={props.pass.buyGoldPass}>
        {props.hotel.text('gold.buy')}
        <PriceImage price={props.season.goldPass} describe={props.describe} />
      </PushButton>
    </Match>
  </Switch>
);
