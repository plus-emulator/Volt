import type { ArenaState, Contestant } from '@volt/snowstorm';
import type { MatchNews, SoundCues } from '@volt/world';
import { isContestant } from './find-contestant.ts';

const SOUNDS = {
  countdown: 'HBSTG_ig_countdown',
  hit: 'HBSTG_snowwar_hit1',
  knockout: 'HBSTG_snowwar_hit3',
  making: 'HBSTG_snowwar_make_snowball',
  miss: 'HBSTG_snowwar_miss',
  taking: 'HBSTG_snowwar_get_snowball',
  throwing: 'HBSTG_snowwar_throw',
  walking: 'HBSTG_snowwar_walk',
  warning: 'HBST_call_for_help',
};
const SUBTURNS_PER_WALK_SOUND = 22;
const WARNED_SECONDS = 5;
const MILLISECONDS_PER_SECOND = 1000;

type ArenaSound = keyof typeof SOUNDS;

const listContestants = ({ objects }: ArenaState): readonly Contestant[] => objects.filter(isContestant);

const hasNewSnowball = (state: ArenaState, previous: ArenaState): boolean => {
  const knownIds = new Set(previous.objects.map(({ id }) => id));
  return state.objects.some(({ id, kind }) => kind === 'snowball' && !knownIds.has(id));
};

export class ArenaSounds {
  readonly #soundCues: SoundCues;
  readonly #ownPlayerId: number;
  #previous: ArenaState | undefined;
  #walkedSubturns = 0;
  #warningTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(soundCues: SoundCues, ownPlayerId: number) {
    this.#soundCues = soundCues;
    this.#ownPlayerId = ownPlayerId;
  }

  announce(news: MatchNews): void {
    if (news.kind === 'countdown') this.#play('countdown');
    if (news.kind === 'started') this.#warnBeforeEnd(news.seconds);
    if (news.kind === 'restored') this.#warnBeforeEnd(news.secondsLeft);
  }

  stop(): void {
    clearTimeout(this.#warningTimer);
  }

  follow(state: ArenaState): void {
    const previous = this.#previous;
    this.#previous = state;
    this.#walk(state);
    if (!previous) return;
    if (hasNewSnowball(state, previous)) this.#play('throwing');
    for (const { hurtId, isKnockout, target } of state.impacts) {
      if (target === 'ground') this.#play('miss');
      if (hurtId !== undefined) this.#play(isKnockout ? 'knockout' : 'hit');
    }
    this.#compareSupplies(state, previous);
  }

  #play(sound: ArenaSound): void {
    this.#soundCues.give({ kind: 'hotelSound', name: SOUNDS[sound] });
  }

  #warnBeforeEnd(seconds: number): void {
    clearTimeout(this.#warningTimer);
    const delay = Math.max(0, seconds - WARNED_SECONDS) * MILLISECONDS_PER_SECOND;
    this.#warningTimer = setTimeout(() => this.#warn(Math.min(seconds, WARNED_SECONDS)), delay);
  }

  #warn(secondsLeft: number): void {
    if (secondsLeft <= 0) return;
    this.#play('warning');
    this.#warningTimer = setTimeout(() => this.#warn(secondsLeft - 1), MILLISECONDS_PER_SECOND);
  }

  #walk(state: ArenaState): void {
    if (!listContestants(state).some(({ isRunning }) => isRunning)) {
      this.#walkedSubturns = 0;
      return;
    }
    if (this.#walkedSubturns % SUBTURNS_PER_WALK_SOUND === 0) this.#play('walking');
    this.#walkedSubturns += 1;
  }

  #compareSupplies(state: ArenaState, previous: ArenaState): void {
    const known = new Map(listContestants(previous).map((contestant) => [contestant.id, contestant]));
    for (const { activity, id, playerId, snowballCount } of listContestants(state)) {
      const before = known.get(id);
      if (!before) continue;
      const hasStartedMaking = activity === 'making' && before.activity !== 'making';
      if (hasStartedMaking && playerId === this.#ownPlayerId) this.#play('making');
      if (snowballCount > before.snowballCount && before.activity !== 'making') this.#play('taking');
    }
  }
}
