import { useWindowTexts } from '../window-texts.tsx';
import type { Sale } from './create-sale.ts';
import styles from './sell-panel.module.css';

interface SaleTermsProps extends Pick<Sale, 'amount' | 'confirmation' | 'price' | 'proceeds'> {
  readonly title: string;
}

export const SaleTerms = (props: SaleTermsProps) => {
  const readText = useWindowTexts();
  const describeProceeds = (): string =>
    readText('inventory.marketplace.make_offer.final_price', {
      commission: props.price() - props.proceeds(),
      finalprice: props.proceeds(),
    });
  const describeOffer = (): string => {
    const amount = props.amount();
    if (amount === 1) {
      return readText('inventory.marketplace.confirm_offer.info', {
        furniname: props.title,
        price: props.proceeds(),
      });
    }
    return readText('inventory.marketplace.confirm_offer.info.multiple', {
      amount,
      furniname: props.title,
      price: props.price(),
      total: props.proceeds() * amount,
    });
  };
  return (
    <p class={styles['terms']}>{props.confirmation.stage() === 'choosing' ? describeProceeds() : describeOffer()}</p>
  );
};
