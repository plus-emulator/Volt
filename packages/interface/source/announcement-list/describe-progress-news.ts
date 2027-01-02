import type { ProgressNews } from '@volt/world';
import type { Wording } from '../window-texts.tsx';
import { nameReason } from '../name-reason.ts';
import type { NoticePictureContent } from './notice-picture.tsx';

interface ProgressDescription {
  readonly message: Wording;
  readonly link?: string;
  readonly picture?: NoticePictureContent;
}

type NewsByKind = { readonly [News in ProgressNews as News['kind']]: News };

type ProgressNewsDescribers = {
  readonly [Kind in keyof NewsByKind]: (news: NewsByKind[Kind]) => ProgressDescription;
};

const DAILY_TASKS = { link: 'event:dailytasks/open', picture: { art: 'notice-daily-tasks' } } as const;

const PROGRESS_NEWS_DESCRIBERS: ProgressNewsDescribers = {
  taskFinished: () => ({ message: { key: 'dailytasks.completed.caption' }, ...DAILY_TASKS }),
  taskClaimed: () => ({ message: { key: 'dailytasks.claimed.caption' }, ...DAILY_TASKS }),
  bonusTaskAdded: () => ({ message: { key: 'dailytasks.bonus_available' }, ...DAILY_TASKS }),
  trackPointsGained: ({ points, task, trackId }) => ({
    message: { key: 'reward_track.task.notification.completed', values: { points } },
    link: `event:reward_track/open/${trackId}`,
    ...(task && { picture: { task, trackId } }),
  }),
  rewardClaimed: ({ isPremium }) => ({
    message: { key: 'reward_track.claim.notification.success' },
    picture: { art: isPremium ? 'notice-track-premium' : 'notice-track-free' },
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
