const MOST_VISITORS_AT_DOOR = 50;

export const addVisitorAtDoor = (visitors: readonly string[], playerName: string): readonly string[] => {
  const hasPlace = visitors.length < MOST_VISITORS_AT_DOOR && !visitors.includes(playerName);
  return hasPlace ? [...visitors, playerName] : visitors;
};
