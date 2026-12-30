import type { Notice } from '@volt/world';
import { lazy, Loading, Show } from 'solid-js';
import type { NoticeSources } from './describe-notice.ts';
import { NoticeBox } from './notice-box.tsx';
import type { NoticePlaceProps } from './notice-place.tsx';

const DescribedNotice = lazy(() => import('./described-notice.tsx'), { export: 'DescribedNotice' });

interface AnnouncementNoticeProps extends NoticeSources, NoticePlaceProps {
  readonly notice: Notice;
}

export const AnnouncementNotice = (props: AnnouncementNoticeProps) => {
  const finished = () => (props.notice.kind === 'notice' ? props.notice : undefined);
  const described = () => (props.notice.kind === 'notice' ? undefined : props.notice);
  return (
    <>
      <Show when={finished()}>
        {(notice) => (
          <NoticeBox
            message={notice().text}
            imageUrl={notice().imageUrl}
            onPress={notice().onPress}
            isCrowdedOut={props.isCrowdedOut}
            onFade={props.onFade}
          />
        )}
      </Show>
      <Show when={described()}>
        {(notice) => (
          <Loading>
            <DescribedNotice
              content={notice()}
              controls={props.controls}
              badges={props.badges}
              isCrowdedOut={props.isCrowdedOut}
              onFade={props.onFade}
            />
          </Loading>
        )}
      </Show>
    </>
  );
};
