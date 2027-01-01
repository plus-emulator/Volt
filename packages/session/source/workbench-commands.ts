import {
  encodeCountRecipes,
  encodeCraft,
  encodeCraftMixture,
  encodeRequestCraftables,
  encodeRequestRecipe,
} from '@volt/protocol/panel-packets.ts';
import { EMPTY_WORKBENCH, failCrafting, type FurnitureContents, type WorkbenchContent } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const SILENCE_MILLISECONDS = 10_000;

export class WorkbenchCommands {
  readonly #contents: FurnitureContents;
  readonly #send: PacketSender;
  #craftTimer: ReturnType<typeof setTimeout> | undefined;
  #knownOutcome: WorkbenchContent['outcome'];

  constructor(contents: FurnitureContents, send: PacketSender) {
    this.#contents = contents;
    this.#send = send;
    contents.subscribe(() => this.#listAgainAfterCraft());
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
    if (this.#startCrafting(furnitureId)) this.#send(encodeCraft({ furnitureId, recipeCode }));
  };

  readonly craftMixture = (furnitureId: number, ingredientIds: readonly number[]): void => {
    if (this.#startCrafting(furnitureId)) this.#send(encodeCraftMixture({ furnitureId, ingredientIds }));
  };

  #listAgainAfterCraft(): void {
    const { shown } = this.#contents;
    if (shown?.kind !== 'workbench' || shown.outcome === this.#knownOutcome) return;
    this.#knownOutcome = shown.outcome;
    if (shown.outcome?.madeClassName) this.#send(encodeRequestCraftables({ furnitureId: shown.furnitureId }));
  }

  #startCrafting(furnitureId: number): boolean {
    const { shown } = this.#contents;
    if (shown?.kind !== 'workbench' || shown.furnitureId !== furnitureId || shown.isCrafting) return false;
    this.#contents.show({ ...shown, outcome: undefined, isCrafting: true });
    clearTimeout(this.#craftTimer);
    this.#craftTimer = setTimeout(() => {
      const current = this.#contents.shown;
      if (current?.kind === 'workbench' && current.furnitureId === furnitureId && current.isCrafting) {
        this.#contents.show(failCrafting(current));
      }
    }, SILENCE_MILLISECONDS);
    return true;
  }
}
