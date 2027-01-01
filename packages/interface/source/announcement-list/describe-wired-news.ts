import type { WiredNews } from '@volt/world';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import type { Wording } from '../window-texts.tsx';
import type { NoticeArt, NoticePictureContent } from './notice-picture.tsx';
import type { WiredNoticeTiming } from './wired-notice.tsx';

interface WiredNewsDescription {
  readonly message: Wording;
  readonly picture?: NoticePictureContent;
  readonly wiredTiming?: WiredNoticeTiming;
}

interface WiredNewsLook {
  readonly key: WindowTextKey;
  readonly art?: NoticeArt;
}

const LOOKS: Readonly<Record<WiredNews, WiredNewsLook>> = {
  copied: { key: 'notification.wired.copied' },
  saved: { key: 'notification.wired.saved' },
  pastedInto: { key: 'notification.wired.pasted_into' },
  pasteRefused: { key: 'notification.wired.pasted_into_fail' },
  changeFailed: { key: 'wiredmenu.variable_management_detail.notification.modification_failed' },
  ownerOnly: { key: 'wiredmenu.error_message.7', art: 'notice-wired-refused' },
  tooManyHolders: { key: 'wiredmenu.variable_overview.highlight.error.too_many', art: 'notice-wired-info' },
};

export const describeWiredNews = (news: WiredNews): WiredNewsDescription => {
  const { art, key } = LOOKS[news];
  return { message: { key }, ...(art ? { picture: { art } } : { wiredTiming: { shownMilliseconds: 3300 } }) };
};
