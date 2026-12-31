const MOST_REMEMBERED = 60;

let recentIds: readonly string[] = [];

export const readRecentVariables = (): readonly string[] => recentIds;

export const rememberVariables = (ids: readonly string[]): void => {
  recentIds = [...new Set([...ids, ...recentIds])].slice(0, MOST_REMEMBERED);
};
