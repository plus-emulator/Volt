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
  readonly outcome: { readonly madeClassName: string | undefined } | undefined;
  readonly isCrafting: boolean;
}

export const EMPTY_WORKBENCH: Omit<WorkbenchContent, 'furnitureId'> = {
  kind: 'workbench',
  craftables: undefined,
  ingredients: [],
  recipe: undefined,
  mixture: undefined,
  outcome: undefined,
  isCrafting: false,
};

export const failCrafting = (workbench: WorkbenchContent): WorkbenchContent => ({
  ...workbench,
  outcome: { madeClassName: undefined },
  isCrafting: false,
});
