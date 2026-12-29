import type { Announcement } from '@volt/world';
import { createMemo, Loading } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import { FadingNotice, type Notice } from '../fading-notice/fading-notice.tsx';
import { describeGroupNews } from './describe-group-news.ts';
import { describeMessage } from './describe-message.ts';

export type NoticeContent = Exclude<Announcement, { readonly kind: 'closing' }>;

interface AnnouncementNoticeProps {
  readonly notice: NoticeContent;
  readonly controls: AnnouncementControls;
  readonly badges: BadgeControls;
  readonly onFade: () => void;
}

export const AnnouncementNotice = (props: AnnouncementNoticeProps) => {
  const describe = async (content: NoticeContent): Promise<Notice> => {
    if (content.kind === 'respected') return { message: `You were respected! That makes ${content.respectCount}.` };
    if (content.kind === 'notice') {
      const { imageUrl, onPress, text } = content;
      return { message: text, ...(imageUrl && { imageUrl }), ...(onPress && { onPress }) };
    }
    if (content.kind === 'message') {
      return { message: describeMessage(content, await props.controls.loadMessageTexts()).text };
    }
    if (content.kind === 'friendOnline') return { message: `${content.name} is online.` };
    if (content.kind === 'group') return { message: describeGroupNews(content.news, content.name) };
    const { title } = (await props.badges.loadDescriber())(content.badgeCode);
    return { message: `You earned ${title}!`, imageUrl: props.badges.locateBadge(content.badgeCode) };
  };
  const notice = createMemo(() => describe(props.notice));
  return (
    <Loading>
      <FadingNotice notice={notice()} onFade={props.onFade} />
    </Loading>
  );
};
