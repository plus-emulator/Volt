/** The official check animation: one engine tick per frame (13 frames over success_pic_1..6), then a 1 s close wait. */
const COMPLETION_FRAMES = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 4];
const COMPLETION_FRAME_MS = 17;
const COMPLETION_CLOSE_WAIT_MS = 1000;

/**
 * Plays the check animation of a completed quest and calls `onEnd` after the close wait. The tracker draws the frames and the
 * quests jobs go on to the next quest at the end, so both keep the same time. Returns a function that stops it.
 */
export const playQuestCompletion = (onFrame: (frame: number) => void, onEnd: () => void): (() => void) => {
    let index = 0;
    let cancelled = false;
    let timeout = 0;

    onFrame(COMPLETION_FRAMES[0]);

    const step = () => {
        if (cancelled) return;

        index++;

        if (index < COMPLETION_FRAMES.length) {
            onFrame(COMPLETION_FRAMES[index]);
            timeout = window.setTimeout(step, COMPLETION_FRAME_MS);

            return;
        }

        timeout = window.setTimeout(() => {
            if (!cancelled) onEnd();
        }, COMPLETION_CLOSE_WAIT_MS);
    };

    timeout = window.setTimeout(step, COMPLETION_FRAME_MS);

    return () => {
        cancelled = true;
        window.clearTimeout(timeout);
    };
};
