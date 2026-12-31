import { type CatalogueOffer, type CatalogueProduct, findSingleProduct } from '@volt/world';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './limited-supply.module.css';

type LimitedEdition = NonNullable<CatalogueProduct['limitedEdition']>;

export const findLimitedEdition = (offer: CatalogueOffer): LimitedEdition | undefined =>
  findSingleProduct(offer)?.limitedEdition;

export const isSoldOut = (offer: CatalogueOffer): boolean => findLimitedEdition(offer)?.remaining === 0;

export const LimitedSupply = (props: { readonly edition: LimitedEdition }) => {
  const readText = useWindowTexts();
  return (
    <dl class={styles['supply']}>
      <dt>{readText('unique.items.left')}</dt>
      <dd class={styles['left']}>{props.edition.remaining}</dd>
      <dt>{readText('unique.items.number.sold')}</dt>
      <dd>{props.edition.size}</dd>
    </dl>
  );
};
