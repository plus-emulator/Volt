import {
  encodeCountRecipes,
  encodeCraft,
  encodeCraftMixture,
  encodeRequestCraftables,
  encodeRequestRecipe,
} from '@volt/protocol';
import { EMPTY_WORKBENCH, type FurnitureContents, type WorkbenchContent } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

export class WorkbenchCommands {
  readonly #contents: FurnitureContents;
  readonly #send: PacketSender;

  constructor(contents: FurnitureContents, send: PacketSender) {
    this.#contents = contents;
    this.#send = send;
  }

  open(furnitureId: number): void {
    this.#contents.show({ ...EMPTY_WORKBENCH, furnitureId });
    this.#send(encodeRequestCraftables({ furnitureId }));
  }

  readonly openRecipe = (workbench: WorkbenchContent, recipeCode: string): void => {
    this.#contents.show({ ...workbench, recipe: undefined, mixture: undefined, outcome: undefined });
    this.#send(encodeRequestRecipe({ recipeCode }));
  };

  readonly mix = (workbench: WorkbenchContent, ingredientIds: readonly number[]): void => {
    this.#contents.show({ ...workbench, recipe: undefined, mixture: undefined, outcome: undefined });
    const { furnitureId } = workbench;
    if (ingredientIds.length > 0) this.#send(encodeCountRecipes({ furnitureId, ingredientIds }));
  };

  readonly craft = (furnitureId: number, recipeCode: string): void => {
    this.#send(encodeCraft({ furnitureId, recipeCode }));
  };

  readonly craftMixture = (furnitureId: number, ingredientIds: readonly number[]): void => {
    this.#send(encodeCraftMixture({ furnitureId, ingredientIds }));
  };
}
