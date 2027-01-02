import type { GroupNews } from '@volt/world';
import type { Wording } from '../window-texts.tsx';
import { nameReason } from '../name-reason.ts';

type NewsByKind = { readonly [News in GroupNews as News['kind']]: News };

type GroupNewsDescribers = { readonly [Kind in keyof NewsByKind]: (news: NewsByKind[Kind]) => Wording };

const GROUP_NEWS_DESCRIBERS: GroupNewsDescribers = {
  invited: () => ({ key: 'groups.invitation.notification' }),
  clubNeeded: () => ({ key: 'groups.create.hc_required' }),
  allDeclined: () => ({ key: 'groups.invitation.reject_all.done' }),
  invitationSent: () => ({ key: 'groups.invite_friends.success' }),
  membershipRequested: ({ playerName }) => `Asks to join your group: ${playerName}`,
  answerRefused: ({ reason }) => nameReason(`groups.result.${reason}`),
  invitationRefused: ({ reason }) => nameReason(`groups.invite_friends.result.${reason}`),
};

export const describeGroupNews = <Kind extends keyof NewsByKind>(kind: Kind, news: NewsByKind[Kind]): Wording =>
  GROUP_NEWS_DESCRIBERS[kind](news);
