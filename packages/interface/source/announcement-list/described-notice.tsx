import { createMemo, Show } from 'solid-js';
import { useWording } from '../window-texts.tsx';
import { describeNotice, type NoticeContent, type NoticeSources } from './describe-notice.ts';
import { FriendNotice } from './friend-notice.tsx';
import { NoticeBox } from './notice-box.tsx';
import type { NoticePlaceProps } from './notice-place.tsx';

interface DescribedNoticeProps extends NoticeSources, NoticePlaceProps {
  readonly content: NoticeContent;
}

export const DescribedNotice = (props: DescribedNoticeProps) => {
  const write = useWording();
  const notice = createMemo(() => describeNotice(props.content.kind, props.content, props));
  const message = () => write(notice().message);
  return (
    <Show
      when={notice().figure}
      fallback={
        <NoticeBox
          message={message()}
          imageUrl={notice().imageUrl}
          onPress={notice().onPress}
          isCrowdedOut={props.isCrowdedOut}
          onFade={props.onFade}
        />
      }
    >
      {(figure) => (
        <FriendNotice message={message()} figure={figure()} isCrowdedOut={props.isCrowdedOut} onFade={props.onFade} />
      )}
    </Show>
  );
};
