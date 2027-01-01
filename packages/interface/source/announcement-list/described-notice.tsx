import { createMemo, Match, Show, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWording } from '../window-texts.tsx';
import { describeNotice, type NoticeContent, type NoticeSources } from './describe-notice.ts';
import { FriendNotice } from './friend-notice.tsx';
import { NoticeBox } from './notice-box.tsx';
import { NoticePicture } from './notice-picture.tsx';
import type { NoticePlaceProps } from './notice-place.tsx';
import { WiredNotice } from './wired-notice.tsx';

interface DescribedNoticeProps extends NoticeSources, NoticePlaceProps {
  readonly content: NoticeContent;
}

export const DescribedNotice = (props: DescribedNoticeProps) => {
  const write = useWording();
  const notice = createMemo(() => describeNotice(props.content.kind, props.content, props));
  const message = () => write(notice().message);
  return (
    <Switch
      fallback={
        <NoticeBox
          message={message()}
          imageUrl={notice().imageUrl}
          picture={
            <Show when={notice().picture} fallback={<ArtIcon name="notice" title="" />}>
              {(picture) => <NoticePicture picture={picture()} />}
            </Show>
          }
          onPress={notice().onPress}
          isCrowdedOut={props.isCrowdedOut}
          onFade={props.onFade}
        />
      }
    >
      <Match when={notice().figure}>
        {(figure) => (
          <FriendNotice
            message={message()}
            figure={figure()}
            onPress={notice().onPress}
            isCrowdedOut={props.isCrowdedOut}
            onFade={props.onFade}
          />
        )}
      </Match>
      <Match when={notice().wiredTiming}>
        {(timing) => (
          <WiredNotice
            controls={props.controls.clicks}
            message={message()}
            timing={timing()}
            isCrowdedOut={props.isCrowdedOut}
            onFade={props.onFade}
          />
        )}
      </Match>
    </Switch>
  );
};
