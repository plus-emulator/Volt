import type { ChatDisplay } from '@volt/world';
import { type Accessor, createSignal, type Setter } from 'solid-js';
import { RISE_INTERVAL_MILLISECONDS } from './describe-chat-display.ts';
import { keepInView, placeNearNeighbours, type Span } from './place-bubble.ts';
import { type BubbleBox, stackBubbles } from './stack-bubbles.ts';

const LONGEST_LOG = 40;
const RISE_STEP = 19;
const SILENCE: BubbleBox = { start: 0, width: 0, height: RISE_STEP, rise: 0, isSilence: true };

export type BubbleSize = Pick<BubbleBox, 'height' | 'width'>;
type BoxByLine = ReadonlyMap<object, BubbleBox>;

interface BubbleFlowOptions {
  readonly findVisibleSpan: () => Span;
  readonly findHighestRise: () => number;
  readonly readDisplay: () => ChatDisplay;
}

const restack = (boxByLine: BoxByLine, isLineByLine: boolean): BoxByLine => {
  const boxes = stackBubbles([...boxByLine.values()], isLineByLine);
  return new Map([...boxByLine.keys()].flatMap((line, order) => (boxes[order] ? [[line, boxes[order]]] : [])));
};

export class BubbleFlow<Words extends object> {
  readonly speeches: Accessor<readonly Words[]>;
  readonly #setSpeeches: Setter<readonly Words[]>;
  readonly #boxByLine: Accessor<BoxByLine>;
  readonly #setBoxByLine: Setter<BoxByLine>;
  readonly #speakerCenters = new WeakMap<Words, number>();
  readonly #options: BubbleFlowOptions;
  #riseTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(options: BubbleFlowOptions) {
    this.#options = options;
    [this.speeches, this.#setSpeeches] = createSignal<readonly Words[]>([]);
    [this.#boxByLine, this.#setBoxByLine] = createSignal<BoxByLine>(new Map());
  }

  findBox(speech: Words): BubbleBox | undefined {
    return this.#boxByLine().get(speech);
  }

  findSpeakerCenter(speech: Words): number {
    return this.#speakerCenters.get(speech) ?? 0;
  }

  add(speech: Words, speakerCenter: number): void {
    this.#speakerCenters.set(speech, speakerCenter);
    this.#setSpeeches((speeches) => [...speeches.slice(1 - LONGEST_LOG), speech]);
    if (this.#options.readDisplay().isLineByLine) this.stop();
    this.#riseTimer ??= this.#scheduleRise();
  }

  resize(speech: Words, size: BubbleSize): void {
    if (!this.speeches().includes(speech)) return;
    const { isLineByLine } = this.#options.readDisplay();
    this.#setBoxByLine((boxByLine) => {
      const box = { rise: 0, ...boxByLine.get(speech), ...size, start: this.#place(speech, size.width, boxByLine) };
      return restack(this.#keepShown(boxByLine).set(speech, box), isLineByLine);
    });
  }

  stop(): void {
    clearTimeout(this.#riseTimer);
    this.#riseTimer = undefined;
  }

  #keepShown(boxByLine: BoxByLine): Map<object, BubbleBox> {
    const shownSpeeches = new Set<object>(this.speeches());
    return new Map([...boxByLine].filter(([line, { isSilence }]) => isSilence || shownSpeeches.has(line)));
  }

  #place(speech: Words, width: number, boxByLine: BoxByLine): number {
    const { isLineByLine } = this.#options.readDisplay();
    const neighbours = isLineByLine ? [] : [...this.#keepShown(boxByLine).values()];
    const start =
      boxByLine.get(speech)?.start ?? placeNearNeighbours(this.findSpeakerCenter(speech), width, neighbours);
    return keepInView({ start, width }, this.#options.findVisibleSpan(), isLineByLine);
  }

  #scheduleRise(): ReturnType<typeof setTimeout> {
    return setTimeout(this.#rise, RISE_INTERVAL_MILLISECONDS[this.#options.readDisplay().speed]);
  }

  readonly #rise = (): void => {
    const highestRise = this.#options.findHighestRise();
    const { isLineByLine } = this.#options.readDisplay();
    const risenBoxes = new Map(
      [...this.#boxByLine()]
        .map(([line, box]) => [line, { ...box, rise: box.rise + RISE_STEP }] as const)
        .filter(([, { height, rise }]) => rise - height < highestRise),
    );
    const isGone = (speech: Words): boolean => this.#boxByLine().has(speech) && !risenBoxes.has(speech);
    const keptSpeeches = this.speeches().filter((speech) => !isGone(speech));
    this.#setSpeeches(keptSpeeches);
    const hasSpeeches = keptSpeeches.length > 0;
    if (isLineByLine) risenBoxes.set({}, SILENCE);
    this.#setBoxByLine(hasSpeeches ? restack(risenBoxes, isLineByLine) : new Map());
    this.#riseTimer = hasSpeeches ? this.#scheduleRise() : undefined;
  };
}
