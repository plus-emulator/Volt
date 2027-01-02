import type { Notice } from '@volt/world';

const FEWEST_BEFORE_CROWDED = 4;
const CROWDED_SHARE = 0.65;

type NoticeByKind = { readonly [Shown in Notice as Shown['kind']]: Shown };

type SubjectReaders = { readonly [Kind in keyof NoticeByKind]: (notice: NoticeByKind[Kind]) => string | number };

const SUBJECT_READERS: SubjectReaders = {
  achieved: ({ badgeCode }) => badgeCode,
  arrived: ({ news }) => Object.values(news).join(' '),
  blockChanged: ({ isBlocked }) => Number(isBlocked),
  chestNews: ({ news }) => Object.values(news).join(' '),
  clicksChanged: ({ isIgnored }) => Number(isIgnored),
  clicksPausable: ({ kind }) => kind,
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
  treasureHunt: ({ news }) => Object.values(news).join(' '),
  tradeCompleted: ({ kind }) => kind,
  wired: ({ news }) => news,
};

const readSubject = <Kind extends keyof NoticeByKind>(kind: Kind, notice: NoticeByKind[Kind]): string | number =>
  SUBJECT_READERS[kind](notice);

const hasSameWords = (first: Notice, second: Notice): boolean =>
  first.kind === second.kind && readSubject(first.kind, first) === readSubject(second.kind, second);

const canLeave = ({ kind }: Notice): boolean => kind !== 'clicksPausable';

export const findCrowdedOut = (notices: readonly Notice[], slotCount: number): ReadonlySet<Notice> => {
  const limit = Math.ceil(Math.max(FEWEST_BEFORE_CROWDED, slotCount * CROWDED_SHARE));
  const staying = [...notices];
  const crowdedOut = new Set<Notice>();
  while (staying.length > limit) {
    const repeated = staying.findIndex((notice, position) =>
      staying.slice(position + 1).some((later) => hasSameWords(notice, later)),
    );
    const [leaving] = staying.splice(repeated < 0 ? staying.findIndex(canLeave) : repeated, 1);
    if (leaving) crowdedOut.add(leaving);
  }
  return crowdedOut;
};
