const WINDOW_MILLISECONDS = 10_000;
const MOST_ERRORS_PER_WINDOW = 5;

export const rationErrors = (): ((error: unknown) => void) => {
  let windowStartedAt = Number.NEGATIVE_INFINITY;
  let errorCount = 0;
  return (error) => {
    const now = performance.now();
    if (now - windowStartedAt >= WINDOW_MILLISECONDS) {
      windowStartedAt = now;
      errorCount = 0;
    }
    errorCount += 1;
    if (errorCount <= MOST_ERRORS_PER_WINDOW) reportError(error);
  };
};
