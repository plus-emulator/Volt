import type { PluginApi, ServerQuestion } from '@volt/plugin-api';
import { type Accessor, createSignal, type Setter } from 'solid-js';
import { Fight } from './fight.ts';
import {
  askCast,
  askLand,
  askStrike,
  type CastAnswer,
  type CatchView,
  spotMessage,
  tellReel,
} from './generated/messages.ts';

export type LineState =
  | { readonly phase: 'resting' | 'casting' }
  | { readonly phase: 'waiting' | 'striking'; readonly cast: number }
  | { readonly phase: 'biting'; readonly cast: number; readonly strikeMilliseconds: number }
  | { readonly phase: 'fighting'; readonly cast: number; readonly fight: Fight }
  | { readonly phase: 'caught'; readonly landed: CatchView }
  | { readonly phase: 'missed'; readonly reason: string };

const RESTING: LineState = { phase: 'resting' };
const MISSED_MILLISECONDS = 2600;
const LATE_STRIKE_MILLISECONDS = 300;
export const CAUGHT_MILLISECONDS = 4500;

export class FishingLine {
  readonly state: Accessor<LineState>;
  readonly isNearWater: Accessor<boolean>;
  readonly #setState: Setter<LineState>;
  readonly #hotel: PluginApi;
  #stopWaiting: (() => void) | undefined;

  constructor(hotel: PluginApi) {
    this.#hotel = hotel;
    [this.state, this.#setState] = createSignal<LineState>(RESTING);
    const [isNearWater, setIsNearWater] = createSignal(false);
    this.isNearWater = isNearWater;
    hotel.messages.listen(spotMessage, ({ near, rodOut }) => {
      setIsNearWater(near);
      if (!rodOut && 'cast' in this.state()) this.#rest();
    });
  }

  readonly cast = async (): Promise<void> => {
    const answer = await this.#askDuring({ phase: 'casting' }, askCast());
    if (!answer) return;
    this.#hotel.turnAvatar({ x: answer.waterX, y: answer.waterY });
    this.#awaitBite(answer);
  };

  readonly strike = async (): Promise<void> => {
    const current = this.state();
    if (current.phase !== 'waiting' && current.phase !== 'biting') return;
    const { cast } = current;
    const answer = await this.#askDuring({ phase: 'striking', cast }, askStrike({ cast }));
    if (answer) this.#change({ phase: 'fighting', cast, fight: new Fight(answer.fight) });
  };

  readonly land = async (isCaught: boolean): Promise<void> => {
    const current = this.state();
    if (current.phase !== 'fighting') return;
    const answer = await this.#askDuring(current, askLand({ cast: current.cast, caught: isCaught }));
    if (!answer) return;
    const { catch: landed } = answer;
    if (landed.fishId === 0) this.#miss('escaped');
    else this.#changeFor({ phase: 'caught', landed }, CAUGHT_MILLISECONDS, this.#rest);
  };

  readonly reelIn = (): void => {
    this.#hotel.messages.send(tellReel());
    this.#rest();
  };

  #awaitBite({ biteInMs, cast, strikeMs }: CastAnswer): void {
    const bite = (): void =>
      this.#changeFor(
        { phase: 'biting', cast, strikeMilliseconds: strikeMs },
        strikeMs + LATE_STRIKE_MILLISECONDS,
        () => this.#miss('too_late'),
      );
    this.#changeFor({ phase: 'waiting', cast }, biteInMs, bite);
  }

  async #askDuring<Answer extends Pick<CastAnswer, 'ok' | 'error'>>(
    asking: LineState,
    question: ServerQuestion<Answer>,
  ): Promise<Answer | undefined> {
    this.#change(asking);
    const answer = await this.#hotel.messages.ask(question);
    if (this.state() !== asking) return undefined;
    if (answer?.ok) return answer;
    this.#miss(answer ? answer.error : 'no_answer');
    return undefined;
  }

  #miss(reason: string): void {
    this.#changeFor({ phase: 'missed', reason }, MISSED_MILLISECONDS, this.#rest);
  }

  #changeFor(next: LineState, milliseconds: number, onEnd: () => void): void {
    this.#change(next);
    this.#stopWaiting = this.#hotel.wait(milliseconds, onEnd);
  }

  #change(next: LineState): void {
    this.#stopWaiting?.();
    this.#setState(next);
  }

  readonly #rest = (): void => this.#change(RESTING);
}
