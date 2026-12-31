import type { ProgressNews } from '@volt/world';
import type { Wording } from '../window-texts.tsx';
import { nameReason } from './name-reason.ts';

interface ProgressDescription {
  readonly message: Wording;
  readonly link?: string;
}

type NewsByKind = { readonly [News in ProgressNews as News['kind']]: News };

type ProgressNewsDescribers = {
  readonly [Kind in keyof NewsByKind]: (news: NewsByKind[Kind]) => ProgressDescription;
};

const DAILY_TASKS_LINK = 'event:dailytasks/open';

const PROGRESS_NEWS_DESCRIBERS: ProgressNewsDescribers = {
  taskFinished: () => ({ message: { key: 'dailytasks.completed.caption' }, link: DAILY_TASKS_LINK }),
  bonusTaskAdded: () => ({ message: { key: 'dailytasks.bonus_available' }, link: DAILY_TASKS_LINK }),
  trackPointsGained: ({ points }) => ({
    message: { key: 'reward_track.task.notification.completed', values: { points } },
    link: 'event:reward_track/open',
  }),
  rewardRefused: ({ reason }) => ({ message: nameReason(`reward_track.claim.notification.fail.${reason}`) }),
  premiumBought: () => ({ message: { key: 'reward_track.premium.notification.success' } }),
  premiumRefused: ({ reason }) => ({ message: nameReason(`reward_track.premium.notification.fail.${reason}`) }),
  earningsRefused: () => ({ message: 'The hotel could not give you this reward.' }),
};

export const describeProgressNews = <Kind extends keyof NewsByKind>(
  kind: Kind,
  news: NewsByKind[Kind],
): ProgressDescription => PROGRESS_NEWS_DESCRIBERS[kind](news);
