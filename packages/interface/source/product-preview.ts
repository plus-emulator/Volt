import type { CatalogueProduct, GroupLook } from '@volt/world';

export type StagedProduct = Pick<CatalogueProduct, 'kind' | 'typeId' | 'variant'>;

export type TurnStep = 1 | -1;

export type ProductTurns = 'none' | 'blocked' | 'possible';

export interface ProductSetting {
  readonly groupLook: GroupLook | undefined;
  readonly isRaised: boolean;
  readonly isWithoutWalls: boolean;
}

export interface ProductPreview {
  readonly show: (product: StagedProduct, setting: ProductSetting) => Promise<boolean>;
  readonly turn: (step: TurnStep) => void;
  readonly changePose: () => void;
  readonly close: () => void;
}

export type ProductPreviewOpener = (
  container: Element,
  onTurnsChange: (turns: ProductTurns) => void,
) => Promise<ProductPreview>;
