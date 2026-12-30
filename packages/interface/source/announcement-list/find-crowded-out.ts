import type { Announcement } from '@volt/world';

const isSameNews = (first: Announcement, second: Announcement): boolean =>
  JSON.stringify(first) === JSON.stringify(second);

export const findCrowdedOut = <Shown extends Announcement>(
  notices: readonly Shown[],
  limit: number,
): ReadonlySet<Shown> => {
  const staying = [...notices];
  const crowdedOut = new Set<Shown>();
  while (staying.length > limit) {
    const repeated = staying.findIndex((notice, position) =>
      staying.slice(position + 1).some((later) => isSameNews(notice, later)),
    );
    for (const notice of staying.splice(Math.max(0, repeated), 1)) crowdedOut.add(notice);
  }
  return crowdedOut;
};
