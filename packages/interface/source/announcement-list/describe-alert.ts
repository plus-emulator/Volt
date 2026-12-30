import type { Announcement } from '@volt/world';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { AlertDescription } from './alert-card.tsx';
import { describeMessage } from './describe-message.ts';
import { describeRefusal } from './describe-refusal.ts';
import { nameReason } from './name-reason.ts';

export type AlertContent = Extract<
  Announcement,
  {
    readonly kind:
      | 'closing'
      | 'contractRefused'
      | 'friendMeeting'
      | 'message'
      | 'questExpired'
      | 'refused'
      | 'renamed'
      | 'reportAnswered'
      | 'reportSent'
      | 'serverFailed'
      | 'tradeCancelled'
      | 'wiredReward';
  }
>;

type ContentByKind = { readonly [Content in AlertContent as Content['kind']]: Content };

type AlertDescribers = {
  readonly [Kind in keyof ContentByKind]: (
    content: ContentByKind[Kind],
    controls: AnnouncementControls,
  ) => AlertDescription | Promise<AlertDescription>;
};

const ROOM_IN_MAINTENANCE = 4013;
const REWARDED = 6;
const BADGE_REWARDED = 7;

const ALERT_DESCRIBERS: AlertDescribers = {
  closing: ({ closedMinutes, minutes }) => ({
    look: 'summarised',
    title: '',
    summary: { key: 'opening.hours.title' },
    text:
      closedMinutes === undefined
        ? { key: 'opening.hours.shutdown', values: { m: minutes } }
        : { key: 'maintenance.shutdown', values: { m: minutes, d: closedMinutes } },
  }),
  contractRefused: () => ({
    title: { key: 'wiredfurni.error.title' },
    text: { key: 'wiredcontracts.error.invalid_rules' },
  }),
  friendMeeting: ({ isFound }) =>
    isFound
      ? { title: { key: 'friendbar.find.success.title' }, text: { key: 'friendbar.find.success.text' } }
      : { title: { key: 'friendbar.find.error.title' }, text: { key: 'friendbar.find.error.text' } },
  message: describeMessage,
  questExpired: () => ({ title: { key: 'quests.expired.title' }, text: { key: 'quests.expired.body' } }),
  refused: describeRefusal,
  renamed: ({ name }) => ({
    title: { key: 'generic.notice' },
    text: { key: 'help.tutorial.name.changed', values: { name } },
  }),
  reportAnswered: ({ text, verdict }) => ({
    title: { key: 'mod.alert.title' },
    text: text || { key: `help.cfh.closed.${verdict}` },
  }),
  reportSent: () => ({ title: { key: 'help.cfh.sent.title' }, text: { key: 'help.cfh.sent.text' } }),
  serverFailed: ({ errorCode }) =>
    errorCode === ROOM_IN_MAINTENANCE
      ? { title: { key: 'connection.room.maintenance.title' }, text: { key: 'connection.room.maintenance.desc' } }
      : {
          title: { key: 'connection.server.error.title' },
          text: { key: 'connection.server.error.desc', values: { errorCode } },
        },
  tradeCancelled: () => ({
    title: { key: 'inventory.trading.notification.title' },
    text: { key: 'inventory.trading.info.closed' },
  }),
  wiredReward: ({ result }) => {
    if (result === REWARDED) {
      return { title: { key: 'wiredfurni.rewardsuccess.title' }, text: { key: 'wiredfurni.rewardsuccess.body' } };
    }
    if (result === BADGE_REWARDED) {
      return { title: { key: 'wiredfurni.badgereceived.title' }, text: { key: 'wiredfurni.badgereceived.body' } };
    }
    return {
      title: { key: 'wiredfurni.rewardfailed.title' },
      text:
        result === undefined
          ? 'There is no reward for you here.'
          : nameReason(`wiredfurni.rewardfailed.reason.${result}`),
    };
  },
};

export const describeAlert = <Kind extends keyof ContentByKind>(
  kind: Kind,
  content: ContentByKind[Kind],
  controls: AnnouncementControls,
): AlertDescription | Promise<AlertDescription> => ALERT_DESCRIBERS[kind](content, controls);
