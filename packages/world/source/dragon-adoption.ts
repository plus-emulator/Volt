import { Subscribable } from './subscribable.ts';

export const DRAGON_COLORS = ['blue', 'purple'] as const;

export type DragonColor = (typeof DRAGON_COLORS)[number];

export type AdoptionStatus = 'checking' | 'open' | 'asking' | 'failed' | 'adopted' | 'closed';

export class DragonAdoption extends Subscribable {
  #status: AdoptionStatus = 'checking';

  get status(): AdoptionStatus {
    return this.#status;
  }

  change(status: AdoptionStatus): void {
    this.#status = status;
    this.announce();
  }
}
