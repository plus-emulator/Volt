import type { Announcement } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import type { NoticeContent, NoticeSources } from './describe-notice.ts';
import { FriendNotice } from './friend-notice.tsx';
import { NoticeBox, type NoticeDescription } from './notice-box.tsx';
import type { NoticePlaceProps } from './notice-place.tsx';

type PlainNotice = Extract<Announcement, { readonly kind: 'notice' }>;

export type ShownNotice = NoticeContent | PlainNotice;

interface AnnouncementNoticeProps extends NoticeSources, NoticePlaceProps {
  readonly notice: ShownNotice;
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
      <Show
        when={notice().figure}
        fallback={<NoticeBox notice={notice()} isCrowdedOut={props.isCrowdedOut} onFade={props.onFade} />}
      >
        {(figure) => (
          <FriendNotice
            message={notice().message}
            figure={figure()}
            isCrowdedOut={props.isCrowdedOut}
            onFade={props.onFade}
          />
        )}
      </Show>
    </Loading>
  );
};
