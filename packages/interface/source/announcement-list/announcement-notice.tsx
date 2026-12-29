import { createMemo, Loading } from 'solid-js';
import { FadingNotice } from '../fading-notice/fading-notice.tsx';
import { PlayerFace } from '../player-face/player-face.tsx';
import type { RoomView } from '../room-view.ts';
import { describeNotice, type NoticeContent, type NoticeSources } from './describe-notice.ts';

interface AnnouncementNoticeProps extends NoticeSources {
  readonly notice: NoticeContent;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onFade: () => void;
}

export const AnnouncementNotice = (props: AnnouncementNoticeProps) => {
  const notice = createMemo(() => describeNotice(props.notice.kind, props.notice, props));
  return (
    <Loading>
      <FadingNotice
        notice={notice()}
        isOverRoom
        showFace={(figure) => <PlayerFace figure={figure} loadPortrait={props.loadPortrait} />}
        onFade={props.onFade}
      />
    </Loading>
  );
};
