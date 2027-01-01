import type { SongPreview } from '@volt/sound';
import { type Room, type Song, Subscribable } from '@volt/world';

interface StartedPreview extends SongPreview {
  readonly hasBegun: boolean;
}

const PREVIEW_MILLISECONDS = 40_000;
const LONGEST_SKIPPED_INTRO = 15_000;

export class SongPreviewer extends Subscribable {
  #preview: StartedPreview | undefined;

  constructor(room: Room) {
    super();
    room.subscribe(({ kind }) => {
      if (kind === 'cleared') this.end();
    });
  }

  get preview(): StartedPreview | undefined {
    return this.#preview;
  }

  readonly start = ({ id, milliseconds }: Song): void => {
    const now = performance.now();
    const skippedIntro = Math.min(LONGEST_SKIPPED_INTRO, Math.max(0, milliseconds - PREVIEW_MILLISECONDS));
    const startedAt = now - skippedIntro;
    const endsAt = Math.min(now + PREVIEW_MILLISECONDS, startedAt + milliseconds);
    this.#change({ songId: id, startedAt, endsAt, hasBegun: false });
  };

  begin(preview: SongPreview): void {
    if (this.#preview === preview) this.#change({ ...this.#preview, hasBegun: true });
  }

  readonly end = (): void => {
    if (this.#preview) this.#change(undefined);
  };

  #change(preview: StartedPreview | undefined): void {
    this.#preview = preview;
    this.announce();
  }
}
