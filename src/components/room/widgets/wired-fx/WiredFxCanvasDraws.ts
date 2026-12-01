const draws = new WeakMap<HTMLCanvasElement, number>();

/** Counts each time an fx canvas is drawn again, so the room pile only re-uploads changed piles. */
export const markWiredFxCanvasDrawn = (canvas: HTMLCanvasElement | null): void => {
    if (canvas) draws.set(canvas, (draws.get(canvas) ?? 0) + 1);
};

export const wiredFxCanvasDraws = (canvas: HTMLCanvasElement): number => draws.get(canvas) ?? 0;
