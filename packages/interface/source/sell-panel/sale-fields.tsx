import type { MarketplaceRules } from '@volt/world';
import { NumberInput } from '../number-field/number-input.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { Sale } from './create-sale.ts';
import styles from './sell-panel.module.css';

interface SaleFieldsProps {
  readonly sale: Sale;
  readonly rules: MarketplaceRules;
}

export const SaleFields = (props: SaleFieldsProps) => {
  const readText = useWindowTexts();
  const nameAmount = (): string => readText('sellinmarketplace.amount', { max_amount: props.sale.mostAmount });
  return (
    <fieldset class={styles['fields']} disabled={props.sale.confirmation.stage() !== 'choosing'}>
      <div class={styles['field']}>
        <span>{readText('inventory.marketplace.make_offer.price_request')}</span>
        <NumberInput
          label={readText('inventory.marketplace.make_offer.price_request')}
          value={props.sale.price()}
          least={props.rules.lowestPrice}
          most={props.rules.highestPrice}
          onChange={props.sale.setPrice}
        />
      </div>
      <div class={styles['field']}>
        <span>{nameAmount()}</span>
        <NumberInput
          label={nameAmount()}
          value={props.sale.amount()}
          least={1}
          most={props.sale.mostAmount}
          onChange={props.sale.setAmount}
        />
      </div>
    </fieldset>
  );
};
