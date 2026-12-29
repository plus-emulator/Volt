import { createMemo, Loading } from 'solid-js';
import { FadingNotice } from '../fading-notice/fading-notice.tsx';
import { describeNotice, type NoticeContent, type NoticeSources } from './describe-notice.ts';

interface AnnouncementNoticeProps extends NoticeSources {
  readonly notice: NoticeContent;
  readonly onFade: () => void;
}

export const AnnouncementNotice = (props: AnnouncementNoticeProps) => {
  const notice = createMemo(() => describeNotice(props.notice.kind, props.notice, props));
  return (
    <Loading>
      <FadingNotice notice={notice()} onFade={props.onFade} />
    </Loading>
  );
};
