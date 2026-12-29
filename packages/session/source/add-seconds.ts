const MILLISECONDS_PER_SECOND = 1000;

export const addSeconds = (moment: number, seconds: number): number => moment + seconds * MILLISECONDS_PER_SECOND;
