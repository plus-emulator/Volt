import type { ShownNotice } from './announcement-notice.tsx';

type NoticeByKind = { readonly [Notice in ShownNotice as Notice['kind']]: Notice };

type SubjectReaders = { readonly [Kind in keyof NoticeByKind]: (notice: NoticeByKind[Kind]) => string | number };

const SUBJECT_READERS: SubjectReaders = {
  achieved: ({ badgeCode }) => badgeCode,
  chestNews: ({ news }) => Object.values(news).join(' '),
  friendOnline: ({ name }) => name,
  friendInSameRoom: ({ kind }) => kind,
  group: ({ news }) => Object.values(news).join(' '),
  itemReceived: ({ giverName, itemId }) => `${itemId} ${giverName}`,
  message: ({ text, topic }) => `${topic} ${text}`,
  muted: ({ seconds }) => seconds,
  notice: ({ text }) => text,
  pet: ({ news }) => Object.values(news).join(' '),
  progress: ({ news }) => Object.values(news).join(' '),
  report: ({ news }) => news,
  respected: ({ respectCount = '' }) => respectCount,
  tradeCompleted: ({ kind }) => kind,
};

const readSubject = <Kind extends keyof NoticeByKind>(kind: Kind, notice: NoticeByKind[Kind]): string | number =>
  SUBJECT_READERS[kind](notice);

const hasSameWords = (first: ShownNotice, second: ShownNotice): boolean =>
  first.kind === second.kind && readSubject(first.kind, first) === readSubject(second.kind, second);

export const findCrowdedOut = (notices: readonly ShownNotice[], limit: number): ReadonlySet<ShownNotice> => {
  const staying = [...notices];
  const crowdedOut = new Set<ShownNotice>();
  while (staying.length > limit) {
    const repeated = staying.findIndex((notice, position) =>
      staying.slice(position + 1).some((later) => hasSameWords(notice, later)),
    );
    for (const notice of staying.splice(Math.max(0, repeated), 1)) crowdedOut.add(notice);
  }
  return crowdedOut;
};
