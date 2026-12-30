import type { Announcement, Cinematic } from '@volt/world';
import { createMemo, createSignal, type Element as SolidElement, For, onSettled } from 'solid-js';
import type { NoticeSources } from './describe-notice.ts';
import { AnnouncementNotice, type ShownNotice } from './announcement-notice.tsx';
import { findCrowdedOut } from './find-crowded-out.ts';
import { followSource } from '../follow-source.ts';
import styles from './notice-column.module.css';

interface NoticeColumnProps extends NoticeSources {
  readonly cinematic: Cinematic;
  readonly notices: readonly ShownNotice[];
  readonly children: SolidElement;
  readonly onFade: (notice: Announcement) => void;
}

const NOTICE_SPACING = 74;
const FEWEST_BEFORE_CROWDED = 4;
const CROWDED_SHARE = 0.65;

export const NoticeColumn = (props: NoticeColumnProps) => {
  const [column, setColumn] = createSignal<HTMLDivElement | undefined>(undefined, { ownedWrite: true });
  const [slotCount, setSlotCount] = createSignal(Number.POSITIVE_INFINITY);
  const hasCameraBar = followSource(props.cinematic, ({ rules }) => rules !== undefined);
  onSettled(() => {
    const element = column();
    const observer = new ResizeObserver(([measured]) => {
      if (measured) setSlotCount(Math.max(1, Math.floor(measured.contentRect.height / NOTICE_SPACING)));
    });
    if (element) observer.observe(element);
    return () => observer.disconnect();
  });
  const placed = createMemo(() => props.notices.slice(0, slotCount()));
  const crowdedOut = createMemo(() =>
    findCrowdedOut(placed(), Math.ceil(Math.max(FEWEST_BEFORE_CROWDED, slotCount() * CROWDED_SHARE))),
  );
  return (
    <div ref={setColumn} class={[styles['column'], hasCameraBar() && styles['belowCameraBar']]}>
      {props.children}
      <For each={placed()}>
        {(notice) => (
          <AnnouncementNotice
            notice={notice}
            controls={props.controls}
            badges={props.badges}
            progress={props.progress}
            isCrowdedOut={crowdedOut().has(notice)}
            onFade={() => props.onFade(notice)}
          />
        )}
      </For>
    </div>
  );
};
