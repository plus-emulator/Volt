import type { CatalogueOffer, CatalogueProduct } from './catalogue.ts';

const NINJA_EFFECT = 108;

const isNinjaEffect = ({ kind, typeId }: CatalogueProduct): boolean => kind === 'effect' && typeId === NINJA_EFFECT;

type Contents = Pick<CatalogueOffer, 'products'>;

export const listMainProducts = ({ products }: Contents): readonly CatalogueProduct[] =>
  products.length > 1 ? products.filter((product) => product.kind !== 'badge' && !isNinjaEffect(product)) : products;

export const findSingleProduct = (offer: Contents): CatalogueProduct | undefined => {
  const [product, ...otherProducts] = listMainProducts(offer);
  return otherProducts.length === 0 ? product : undefined;
};

export const isBundle = (offer: Contents): boolean => listMainProducts(offer).length > 1;

export const findAddedBadge = ({ products }: Contents): string | undefined =>
  products.length > 1 ? products.find(({ kind }) => kind === 'badge')?.variant : undefined;

export const hasNinjaEffect = ({ products }: Contents): boolean =>
  products.length === 2 && products.some(isNinjaEffect);
