import type { ShownPicture } from '@volt/world';

export const readRange = ({ picture, range }: ShownPicture): readonly [lowest: bigint, highest: bigint] => {
  const [lowest = picture.lowest, highest = picture.highest] = range;
  return [lowest, highest];
};

export const hasLastLevel = (shown: ShownPicture): boolean => {
  const [lowest, highest] = readRange(shown);
  return shown.options.get('is_maxed') === 'true' && lowest === highest && shown.value >= highest;
};

export const readFilledPart = (shown: ShownPicture): number => {
  const [lowest, highest] = readRange(shown);
  if (highest === lowest) return 0;
  return Math.max(0, Math.min(1, Number(shown.value - lowest) / Number(highest - lowest)));
};
