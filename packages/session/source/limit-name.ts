const LONGEST_NAME = 125;

export const limitName = (name: string): string => name.slice(0, LONGEST_NAME);
