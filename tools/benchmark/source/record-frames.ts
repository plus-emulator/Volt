export const wait = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

export const recordFrames = async (
  activity: () => Promise<void>,
  onFrame?: (elapsedMilliseconds: number) => void,
): Promise<readonly number[]> => {
  const frameTimes: number[] = [];
  let startedAt: number | undefined;
  let previousAt = 0;
  let requestedFrame = 0;
  const follow = (now: number): void => {
    if (startedAt === undefined) startedAt = now;
    else frameTimes.push(now - previousAt);
    previousAt = now;
    onFrame?.(now - startedAt);
    requestedFrame = requestAnimationFrame(follow);
  };
  requestedFrame = requestAnimationFrame(follow);
  await activity();
  cancelAnimationFrame(requestedFrame);
  return frameTimes;
};
