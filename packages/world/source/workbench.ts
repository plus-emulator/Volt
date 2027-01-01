export interface Craftable {
  readonly recipeCode: string;
  readonly className: string;
}

export interface Ingredient {
  readonly className: string;
  readonly amount: number;
}

export interface WorkbenchContent {
  readonly kind: 'workbench';
  readonly furnitureId: number;
  readonly craftables: readonly Craftable[] | undefined;
  readonly ingredients: readonly string[];
  readonly recipe: readonly Ingredient[] | undefined;
  readonly mixture: { readonly isComplete: boolean; readonly otherRecipeCount: number } | undefined;
  readonly outcome: { readonly madeClassName: string } | undefined;
  readonly isCrafting: boolean;
}

export const EMPTY_MIXER: Pick<WorkbenchContent, 'recipe' | 'mixture' | 'outcome' | 'isCrafting'> = {
  recipe: undefined,
  mixture: undefined,
  outcome: undefined,
  isCrafting: false,
};

export const EMPTY_WORKBENCH: Omit<WorkbenchContent, 'furnitureId'> = {
  kind: 'workbench',
  craftables: undefined,
  ingredients: [],
  ...EMPTY_MIXER,
};

export const failCrafting = (workbench: WorkbenchContent): WorkbenchContent => ({
  ...workbench,
  ...EMPTY_MIXER,
  outcome: { madeClassName: '' },
});
