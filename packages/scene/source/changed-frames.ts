import type { Frame } from './sprite.ts';

export class ChangedFrames {
  readonly #changed = new WeakMap<Frame, Map<string, Frame>>();

  find(frame: Frame, change: string, draw: () => Frame): Frame {
    const known = this.#changed.get(frame) ?? new Map<string, Frame>();
    const changed = known.get(change) ?? draw();
    known.set(change, changed);
    this.#changed.set(frame, known);
    return changed;
  }
}
