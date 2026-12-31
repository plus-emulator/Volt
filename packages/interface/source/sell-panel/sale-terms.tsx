import type { MarketFurniture, MarketplaceRules } from '@volt/world';
import { createEffect, Show } from 'solid-js';
import { copyText } from '../copy-text.ts';
import { followSource } from '../follow-source.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { Sale } from './create-sale.ts';
import styles from './sell-panel.module.css';

interface SaleTermsProps {
  readonly sale: Sale;
  readonly rules: MarketplaceRules;
  readonly furniture: Pick<MarketFurniture, 'kind' | 'typeId'>;
  readonly controls: MarketplaceControls;
}

const MarketPrices = (props: SaleTermsProps) => {
  const readText = useWindowTexts();
  const { commands, marketplace } = props.controls;
  const latest = followSource(marketplace, ({ history }) => history);
  const history = () => {
    const shown = latest();
    return shown?.kind === props.furniture.kind && shown.typeId === props.furniture.typeId ? shown : undefined;
  };
  const suggestedPrice = () => history()?.suggestedPrice ?? 0;
  const copySuggestedPrice = (): void => {
    const price = props.sale.setPrice(suggestedPrice());
    copyText(String(price));
  };
  createEffect(
    () => ({ kind: props.furniture.kind, typeId: props.furniture.typeId }),
    (furniture) => commands.requestHistory(furniture),
  );
  return (
    <>
      <Show when={history()?.averagePrice}>
        {(price) => (
          <p>
            {readText('inventory.marketplace.make_offer.average_price', {
              days: props.rules.averageDays,
              price: price(),
            })}
          </p>
        )}
      </Show>
      <Show when={history()?.lowestPrice}>
        {(price) => <p>{readText('inventory.marketplace.make_offer.lowest_price', { price: price() })}</p>}
      </Show>
      <Show when={suggestedPrice() > 0}>
        <p>{readText('inventory.marketplace.make_offer.suggested_price', { price: suggestedPrice() })}</p>
        <span class={styles['copy']}>
          <PushButton onPress={copySuggestedPrice}>
            {readText('inventory.marketplace.make_offer.copy_suggested_price')}
          </PushButton>
        </span>
      </Show>
    </>
  );
};

export const SaleTerms = (props: SaleTermsProps) => {
  const readText = useWindowTexts();
  const describeFinalPrice = (): string => {
    if (props.sale.refusal() !== '') return props.sale.refusal();
    if (props.sale.price() < props.rules.lowestPrice) {
      return readText('shop.marketplace.invalid.price', {
        minPrice: props.rules.lowestPrice,
        maxPrice: props.rules.highestPrice,
      });
    }
    return `${readText('sell.in.marketplace.revenue.label')}: ${props.sale.proceeds()}`;
  };
  return (
    <div class={styles['terms']}>
      <MarketPrices {...props} />
      <output class={[styles['box'], styles['finalPrice']]}>{describeFinalPrice()}</output>
    </div>
  );
};
