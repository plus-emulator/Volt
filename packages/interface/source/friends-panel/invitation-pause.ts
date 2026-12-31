const PAUSE_MILLISECONDS = 60_000;

let sentAt = Number.NEGATIVE_INFINITY;

export const noteInvitation = (): void => {
  sentAt = performance.now();
};

export const hasInvitedLately = (): boolean => performance.now() - sentAt < PAUSE_MILLISECONDS;
