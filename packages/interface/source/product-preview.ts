import type { CatalogueProduct, GroupLook } from '@volt/world';

export type StagedProduct = Pick<CatalogueProduct, 'kind' | 'typeId' | 'variant'>;

export type TurnStep = 1 | -1;

export interface ProductPreview {
  readonly show: (product: StagedProduct, groupLook: GroupLook | undefined) => Promise<boolean>;
  readonly turn: (step: TurnStep) => void;
  readonly changePose: () => void;
  readonly close: () => void;
}

export type ProductPreviewOpener = (container: Element) => Promise<ProductPreview>;
