import type { Announcement, HotelMessage } from './announcements.ts';

export type Alert = Extract<
  Announcement,
  {
    readonly kind:
      | 'closing'
      | 'contractRefused'
      | 'discRefused'
      | 'forumClosed'
      | 'friendListFull'
      | 'friendMeeting'
      | 'limitedEditionSoldOut'
      | 'message'
      | 'purchaseForbidden'
      | 'questExpired'
      | 'refused'
      | 'renamed'
      | 'reportAnswered'
      | 'reportingDisabled'
      | 'reportReplied'
      | 'reportSent'
      | 'scratchRefused'
      | 'serverFailed'
      | 'teleportersPaired'
      | 'tradeCancelled'
      | 'wiredReward';
  }
>;

type WindowNews = Extract<Announcement, { readonly kind: 'clubGiftsReady' | 'dailyMessages' | 'requirementMissed' }>;

export type Notice = Exclude<Announcement, Exclude<Alert, HotelMessage> | WindowNews>;

const ALERT_KINDS: ReadonlySet<Announcement['kind']> = new Set([
  'closing',
  'contractRefused',
  'discRefused',
  'forumClosed',
  'friendListFull',
  'friendMeeting',
  'limitedEditionSoldOut',
  'purchaseForbidden',
  'questExpired',
  'refused',
  'renamed',
  'reportAnswered',
  'reportingDisabled',
  'reportReplied',
  'reportSent',
  'scratchRefused',
  'serverFailed',
  'teleportersPaired',
  'tradeCancelled',
  'wiredReward',
]);
const WINDOW_KINDS: ReadonlySet<Announcement['kind']> = new Set([
  'clubGiftsReady',
  'dailyMessages',
  'requirementMissed',
]);
const PLAY_ON_KINDS: ReadonlySet<Announcement['kind']> = new Set(['discRefused', 'wiredReward']);
const NOTICE_TOPICS = /^(?:wired\.error|content_moderation\.message_blocked|forums\.)/;

const isFadingMessage = ({ isFading, topic }: HotelMessage): boolean => isFading === true || NOTICE_TOPICS.test(topic);

export const isAlert = (announcement: Announcement): announcement is Alert =>
  announcement.kind === 'message' ? !isFadingMessage(announcement) : ALERT_KINDS.has(announcement.kind);

export const isPlayOnAlert = (announcement: Announcement): announcement is Alert =>
  PLAY_ON_KINDS.has(announcement.kind);

export const isBlockingAlert = (announcement: Announcement): announcement is Alert =>
  isAlert(announcement) && !isPlayOnAlert(announcement);

export const isNotice = (announcement: Announcement): announcement is Notice =>
  !isAlert(announcement) && !WINDOW_KINDS.has(announcement.kind);
