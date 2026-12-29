export const describeOthers = (friendCount: number): string => {
  if (friendCount < 2) return '';
  return friendCount === 2 ? 'and 1 other' : `and ${friendCount - 1} others`;
};
