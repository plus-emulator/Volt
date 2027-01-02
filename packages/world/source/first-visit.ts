import { Subscribable } from './subscribable.ts';

export type FirstVisitStep = 'style' | 'room';

export class FirstVisit extends Subscribable {
  #steps: readonly FirstVisitStep[] = [];
  #isBeginner = false;

  get step(): FirstVisitStep | undefined {
    return this.#steps[0];
  }

  get isBeginner(): boolean {
    return this.#isBeginner;
  }

  open(steps: readonly FirstVisitStep[]): void {
    this.#steps = steps;
    this.announce();
  }

  finish(finishedStep: FirstVisitStep): void {
    this.open(this.#steps.filter((step) => step !== finishedStep));
  }

  judgeExperience(isBeginner: boolean): void {
    this.#isBeginner = isBeginner;
    this.announce();
  }
}
