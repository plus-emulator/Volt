import type { CatalogueOffer, CatalogueProduct } from './catalogue.ts';

type Contents = Pick<CatalogueOffer, 'products'>;

export const listMainProducts = ({ products }: Contents): readonly CatalogueProduct[] =>
  products.length > 1 ? products.filter(({ kind }) => kind !== 'badge') : products;

export const findSingleProduct = (offer: Contents): CatalogueProduct | undefined => {
  const [product, ...otherProducts] = listMainProducts(offer);
  return otherProducts.length === 0 ? product : undefined;
};

export const isBundle = (offer: Contents): boolean => listMainProducts(offer).length > 1;

export const findAddedBadge = ({ products }: Contents): string | undefined =>
  products.length > 1 ? products.find(({ kind }) => kind === 'badge')?.variant : undefined;
