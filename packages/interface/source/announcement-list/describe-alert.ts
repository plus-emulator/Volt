import type { Alert } from '@volt/world';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { AlertDescription } from './alert-card.tsx';
import { describeMessage } from './describe-message.ts';
import { describeRefusal } from './describe-refusal.ts';
import { nameReason } from '../name-reason.ts';

type ContentByKind = { readonly [Content in Alert as Content['kind']]: Content };

type AlertDescribers = {
  readonly [Kind in keyof ContentByKind]: (
    content: ContentByKind[Kind],
    controls: AnnouncementControls,
  ) => AlertDescription | Promise<AlertDescription>;
};

const ROOM_IN_MAINTENANCE = 4013;
const REWARDED = 6;
const BADGE_REWARDED = 7;

const describeReward = (result: number | undefined): AlertDescription => {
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
};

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
  discRefused: () => ({
    title: { key: 'playlist.editor.alert.playlist.full.title' },
    text: { key: 'playlist.editor.alert.playlist.full' },
  }),
  forumClosed: ({ refusal }) => ({
    title: { key: 'notification.forums.error.access_denied.title' },
    text: {
      key: `groupforum.view.error.${refusal}`,
      values: { operation: { key: 'groupforum.view.error.operation_read' } },
    },
  }),
  friendMeeting: ({ isFound }) =>
    isFound
      ? { title: { key: 'friendbar.find.success.title' }, text: { key: 'friendbar.find.success.text' } }
      : { title: { key: 'friendbar.find.error.title' }, text: { key: 'friendbar.find.error.text' } },
  friendListFull: ({ clubLimit, limit }) => ({
    title: { key: 'friendlist.listfull.title' },
    text: { key: 'friendlist.listfull.text', values: { mylimit: limit, clublimit: clubLimit } },
  }),
  limitedEditionSoldOut: () => ({
    title: { key: 'catalog.alert.limited_edition_sold_out.title' },
    text: { key: 'catalog.alert.limited_edition_sold_out.message' },
  }),
  message: describeMessage,
  purchaseForbidden: ({ isClubNeeded }) => ({
    title: { key: 'catalog.alert.purchasenotallowed.title' },
    text: { key: `catalog.alert.purchasenotallowed.${isClubNeeded ? 'hc' : 'unknown'}.description` },
  }),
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
  reportingDisabled: ({ linkUrl }) => ({
    look: 'summarised',
    title: { key: 'help.emergency.global_mute.caption' },
    summary: { key: 'help.emergency.global_mute.subtitle' },
    text: { key: 'help.emergency.global_mute.message' },
    link: linkUrl === '' ? undefined : { url: linkUrl, title: { key: 'help.emergency.global_mute.link' } },
  }),
  reportReplied: ({ text }) => ({ title: { key: 'help.cfh.reply.title' }, text }),
  reportSent: ({ text }) => ({ title: { key: 'help.cfh.sent.title' }, text: text || { key: 'help.cfh.sent.text' } }),
  scratchRefused: ({ accountDays, requiredDays }) => ({
    title: { key: 'error.title' },
    text: {
      key: 'room.error.pets.respectfailed',
      values: { required_age: requiredDays, avatar_age: accountDays },
    },
  }),
  serverFailed: ({ errorCode }) =>
    errorCode === ROOM_IN_MAINTENANCE
      ? { title: { key: 'connection.room.maintenance.title' }, text: { key: 'connection.room.maintenance.desc' } }
      : {
          title: { key: 'connection.server.error.title' },
          text: { key: 'connection.server.error.desc', values: { errorCode } },
        },
  teleportersPaired: ({ isPaired }) => ({
    title: { key: 'teleport.relink' },
    text: { key: isPaired ? 'teleport.relink.success' : 'teleport.relink.failure' },
  }),
  tradeCancelled: () => ({
    title: { key: 'inventory.trading.notification.title' },
    text: { key: 'inventory.trading.info.closed' },
  }),
  wiredReward: ({ result }) => describeReward(result),
};

export const describeAlert = <Kind extends keyof ContentByKind>(
  kind: Kind,
  content: ContentByKind[Kind],
  controls: AnnouncementControls,
): AlertDescription | Promise<AlertDescription> => ALERT_DESCRIBERS[kind](content, controls);
