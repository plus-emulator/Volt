import type { Speech } from '@volt/world';
import { type Accessor, createSignal, type Setter } from 'solid-js';
import { type BubbleBox, type BubbleSize, stackBubbles } from './stack-bubbles.ts';

const LONGEST_LOG = 40;
const RISE_INTERVAL_MILLISECONDS = 6000;
const RISE_STEP = 19;

type BoxBySpeech = ReadonlyMap<Speech, BubbleBox>;

const restack = (boxBySpeech: BoxBySpeech): BoxBySpeech => {
  const boxes = stackBubbles([...boxBySpeech.values()]);
  return new Map([...boxBySpeech.keys()].flatMap((speech, order) => (boxes[order] ? [[speech, boxes[order]]] : [])));
};

export class BubbleFlow {
  readonly speeches: Accessor<readonly Speech[]>;
  readonly #setSpeeches: Setter<readonly Speech[]>;
  readonly #boxBySpeech: Accessor<BoxBySpeech>;
  readonly #setBoxBySpeech: Setter<BoxBySpeech>;
  readonly #centers = new WeakMap<Speech, number>();
  readonly #findHighestRise: () => number;
  #riseTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(findHighestRise: () => number) {
    this.#findHighestRise = findHighestRise;
    [this.speeches, this.#setSpeeches] = createSignal<readonly Speech[]>([]);
    [this.#boxBySpeech, this.#setBoxBySpeech] = createSignal<BoxBySpeech>(new Map());
  }

  findBox(speech: Speech): BubbleBox | undefined {
    return this.#boxBySpeech().get(speech);
  }

  isLatestOfSpeaker(speech: Speech): boolean {
    const { roomIndex } = speech.speaker;
    return this.speeches().findLast(({ speaker }) => speaker.roomIndex === roomIndex) === speech;
  }

  add(speech: Speech, center: number): void {
    this.#centers.set(speech, center);
    this.#setSpeeches((speeches) => [...speeches.slice(1 - LONGEST_LOG), speech]);
    this.#riseTimer ??= setTimeout(this.#rise, RISE_INTERVAL_MILLISECONDS);
  }

  resize(speech: Speech, size: BubbleSize): void {
    this.#setBoxBySpeech((boxBySpeech) => {
      const { center = this.#centers.get(speech) ?? 0, rise = 0 } = boxBySpeech.get(speech) ?? {};
      return restack(new Map(boxBySpeech).set(speech, { ...size, center, rise }));
    });
  }

  stop(): void {
    clearTimeout(this.#riseTimer);
  }

  readonly #rise = (): void => {
    const highestRise = this.#findHighestRise();
    const boxes = [...this.#boxBySpeech()].map(
      ([speech, box]) => [speech, { ...box, rise: box.rise + RISE_STEP }] as const,
    );
    const goneSpeeches = new Set(
      boxes.filter(([, box]) => box.rise - box.height >= highestRise).map(([speech]) => speech),
    );
    const keptSpeeches = this.speeches().filter((speech) => !goneSpeeches.has(speech));
    this.#setBoxBySpeech(new Map(boxes.filter(([speech]) => !goneSpeeches.has(speech))));
    this.#setSpeeches(keptSpeeches);
    this.#riseTimer = keptSpeeches.length > 0 ? setTimeout(this.#rise, RISE_INTERVAL_MILLISECONDS) : undefined;
  };
}
