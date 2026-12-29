const sortNumbers = (numbers: readonly number[]): readonly number[] =>
  numbers.toSorted((first, second) => first - second);

export const findPercentile = (numbers: readonly number[], percentile: number): number => {
  const sorted = sortNumbers(numbers);
  return sorted[Math.max(0, Math.ceil((percentile / 100) * sorted.length) - 1)] ?? 0;
};

export const averageMiddleHalf = (numbers: readonly number[]): number => {
  const quarter = Math.floor(numbers.length / 4);
  const middle = sortNumbers(numbers).slice(quarter, numbers.length - quarter);
  return middle.reduce((total, number) => total + number, 0) / middle.length;
};

export const countDroppedFrames = (frameTimes: readonly number[], displayInterval: number): number =>
  frameTimes.reduce((total, frameTime) => total + Math.max(0, Math.round(frameTime / displayInterval) - 1), 0);
