import type { AvatarEffect } from './avatar-effect.ts';
import type { EffectStage } from './effect-stages.ts';

export interface PlayedEffect extends EffectStage {
  readonly effect: AvatarEffect | undefined;
}

export class EffectPlayer {
  #stages: readonly PlayedEffect[] = [];
  #stageEndsAt: number | undefined;

  get effect(): AvatarEffect | undefined {
    return this.#stages[0]?.effect;
  }

  get effectNumber(): number {
    return this.#stages[0]?.effectNumber ?? 0;
  }

  get nextChangeAt(): number {
    return this.#stageEndsAt ?? Number.POSITIVE_INFINITY;
  }

  start(stages: readonly PlayedEffect[]): void {
    this.#stages = stages;
    this.#stageEndsAt = undefined;
  }

  update(now: number): void {
    if (this.#stageEndsAt !== undefined && now >= this.#stageEndsAt) this.start(this.#stages.slice(1));
    const [stage] = this.#stages;
    if (stage) this.#stageEndsAt ??= now + stage.milliseconds;
  }
}
