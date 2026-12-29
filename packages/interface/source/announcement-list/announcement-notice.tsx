import type { Announcement } from '@volt/world';
import { createMemo, Loading } from 'solid-js';
import { PlayerFace } from '../player-face/player-face.tsx';
import type { NoticeContent, NoticeSources } from './describe-notice.ts';
import { NoticeBox, type NoticeDescription } from './notice-box.tsx';

type PlainNotice = Extract<Announcement, { readonly kind: 'notice' }>;

export type ShownNotice = NoticeContent | PlainNotice;

interface AnnouncementNoticeProps extends NoticeSources {
  readonly notice: ShownNotice;
  readonly onFade: () => void;
}

const readNotice = ({ imageUrl, onPress, text }: PlainNotice): NoticeDescription => ({
  message: text,
  ...(imageUrl && { imageUrl }),
  ...(onPress && { onPress }),
});

const loadNotice = async (content: NoticeContent, sources: NoticeSources): Promise<NoticeDescription> => {
  const { describeNotice } = await import('./describe-notice.ts');
  return describeNotice(content.kind, content, sources);
};

export const AnnouncementNotice = (props: AnnouncementNoticeProps) => {
  const notice = createMemo(() =>
    props.notice.kind === 'notice' ? readNotice(props.notice) : loadNotice(props.notice, props),
  );
  return (
    <Loading>
      <NoticeBox notice={notice()} showFace={(figure) => <PlayerFace figure={figure} />} onFade={props.onFade} />
    </Loading>
  );
};
