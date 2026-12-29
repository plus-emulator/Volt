import type { ChatDisplay, Speech } from '@volt/world';
import { type Accessor, createSignal, type Setter } from 'solid-js';
import { RISE_INTERVAL_MILLISECONDS } from './describe-chat-display.ts';
import { type BubbleBox, type BubbleSize, stackBubbles } from './stack-bubbles.ts';

const LONGEST_LOG = 40;
const RISE_STEP = 19;

type BoxBySpeech = ReadonlyMap<Speech, BubbleBox>;

interface Span {
  readonly start: number;
  readonly end: number;
}

interface BubbleFlowOptions {
  readonly findVisibleSpan: () => Span;
  readonly findHighestRise: () => number;
  readonly readDisplay: () => ChatDisplay;
}

const EDGE_GAP = 4;

const keepInside = (center: number, width: number, { end, start }: Span): number => {
  const reach = width / 2 + EDGE_GAP;
  return Math.max(start + reach, Math.min(center, end - reach));
};

const restack = (boxBySpeech: BoxBySpeech, isLineByLine: boolean): BoxBySpeech => {
  const boxes = stackBubbles([...boxBySpeech.values()], isLineByLine);
  return new Map([...boxBySpeech.keys()].flatMap((speech, order) => (boxes[order] ? [[speech, boxes[order]]] : [])));
};

export class BubbleFlow {
  readonly speeches: Accessor<readonly Speech[]>;
  readonly #setSpeeches: Setter<readonly Speech[]>;
  readonly #boxBySpeech: Accessor<BoxBySpeech>;
  readonly #setBoxBySpeech: Setter<BoxBySpeech>;
  readonly #speakerCenters = new WeakMap<Speech, number>();
  readonly #options: BubbleFlowOptions;
  #riseTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(options: BubbleFlowOptions) {
    this.#options = options;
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

  add(speech: Speech, speakerCenter: number): void {
    this.#speakerCenters.set(speech, speakerCenter);
    this.#setSpeeches((speeches) => [...speeches.slice(1 - LONGEST_LOG), speech]);
    this.#riseTimer ??= this.#scheduleRise();
  }

  resize(speech: Speech, size: BubbleSize): void {
    const shownSpeeches = new Set(this.speeches());
    if (!shownSpeeches.has(speech)) return;
    this.#setBoxBySpeech((boxBySpeech) => {
      const speakerCenter = this.#speakerCenters.get(speech) ?? 0;
      const center = keepInside(speakerCenter, size.width, this.#options.findVisibleSpan());
      const rise = boxBySpeech.get(speech)?.rise ?? 0;
      const shownBoxes = new Map([...boxBySpeech].filter(([shown]) => shownSpeeches.has(shown)));
      return restack(
        shownBoxes.set(speech, { ...size, center, pointerShift: speakerCenter - center, rise }),
        this.#options.readDisplay().isLineByLine,
      );
    });
  }

  stop(): void {
    clearTimeout(this.#riseTimer);
  }

  #scheduleRise(): ReturnType<typeof setTimeout> {
    return setTimeout(this.#rise, RISE_INTERVAL_MILLISECONDS[this.#options.readDisplay().speed]);
  }

  readonly #rise = (): void => {
    const highestRise = this.#options.findHighestRise();
    const boxes = [...this.#boxBySpeech()].map(
      ([speech, box]) => [speech, { ...box, rise: box.rise + RISE_STEP }] as const,
    );
    const goneSpeeches = new Set(
      boxes.filter(([, box]) => box.rise - box.height >= highestRise).map(([speech]) => speech),
    );
    const keptSpeeches = this.speeches().filter((speech) => !goneSpeeches.has(speech));
    this.#setBoxBySpeech(new Map(boxes.filter(([speech]) => !goneSpeeches.has(speech))));
    this.#setSpeeches(keptSpeeches);
    this.#riseTimer = keptSpeeches.length > 0 ? this.#scheduleRise() : undefined;
  };
}
