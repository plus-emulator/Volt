const LONGEST_AGE_MILLISECONDS = 600_000;

let requestedAt = Number.NEGATIVE_INFINITY;

export const notePromotionRequest = (): void => {
  requestedAt = performance.now();
};

export const hasFreshPromotions = (): boolean => performance.now() - requestedAt <= LONGEST_AGE_MILLISECONDS;
