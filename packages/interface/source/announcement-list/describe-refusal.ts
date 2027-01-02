import type { Announcement, RefusedAction } from '@volt/world';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import type { Wording } from '../window-texts.tsx';
import type { AlertDescription } from './alert-card.tsx';
import { nameReason, UNKNOWN_REASON } from '../name-reason.ts';

type Refusal = Extract<Announcement, { readonly kind: 'refused' }>;

const ALREADY_TRADING = 7;
const PARTNER_TRADING = 8;

const TRADE_RUNNING: AlertDescription = {
  title: { key: 'inventory.trading.notification.title' },
  text: { key: 'inventory.trading.info.already_open' },
};

const BEFRIENDING_KEYS: Readonly<Record<number, WindowTextKey>> = {
  1: 'friendlist.error.friendlistownlimit',
  2: 'friendlist.error.friendlistlimitofrequester',
  3: 'friendlist.error.friend_requests_disabled',
  4: 'friendlist.error.requestnotfound',
  7: 'friendlist.error.blocked_by_them',
  8: 'friendlist.error.blocked_by_you',
};

const FOLLOWING_KEYS: Readonly<Record<number, WindowTextKey>> = {
  0: 'friendlist.followerror.notfriend',
  1: 'friendlist.followerror.offline',
  2: 'friendlist.followerror.hotelview',
  3: 'friendlist.followerror.prevented',
};

const nameKey = (key: WindowTextKey | undefined): Wording => (key ? { key } : UNKNOWN_REASON);

const REFUSAL_DESCRIBERS: Readonly<Record<RefusedAction, (refusal: Refusal) => AlertDescription>> = {
  befriending: ({ reason }) => ({
    look: 'summarised',
    title: { key: 'friendlist.alert.title' },
    text: nameKey(BEFRIENDING_KEYS[reason]),
  }),
  following: ({ reason }) => ({
    look: 'summarised',
    title: { key: 'friendlist.alert.title' },
    text: nameKey(FOLLOWING_KEYS[reason]),
  }),
  groupEditing: ({ reason }) => ({
    title: { key: 'group.edit.fail.title' },
    text: nameReason(`group.edit.fail.${reason}`),
  }),
  groupJoining: ({ reason }) => ({
    title: { key: 'group.joinfail.title' },
    text: nameReason(`group.joinfail.${reason}`),
  }),
  membershipChange: ({ reason }) => ({
    title: { key: 'group.membermgmt.fail.title' },
    text: nameReason(`group.membermgmt.fail.${reason}`),
  }),
  nesting: ({ reason }) => ({
    look: 'summarised',
    title: { key: 'gotobreedingnestfailure.caption' },
    summary: { key: 'gotobreedingnestfailure.subtitle' },
    text: nameReason(`gotobreedingnestfailure.message.${reason}`),
  }),
  trading: ({ playerName = '', reason }) =>
    reason === ALREADY_TRADING || reason === PARTNER_TRADING
      ? TRADE_RUNNING
      : {
          look: 'summarised',
          title: { key: 'inventory.trading.openfail.title' },
          summary: { key: 'inventory.trading.openfail.caption' },
          text: nameReason(`inventory.trading.openfail.${reason}`, { otherusername: playerName }),
        },
  wiredTrading: ({ reason }) => ({
    title: { key: 'wired_transactions.notification.fail.popup.title' },
    text: {
      key: 'wired_transactions.notification.fail',
      values: { reason: nameReason(`wired_transactions.notification.fail.${reason}`) },
    },
  }),
};

export const describeRefusal = (refusal: Refusal): AlertDescription => REFUSAL_DESCRIBERS[refusal.action](refusal);
