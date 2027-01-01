import type { Announcement, Cinematic, Notice } from '@volt/world';
import { createMemo, createSignal, type Element as SolidElement, For, onSettled } from 'solid-js';
import type { NoticeSources } from './describe-notice.ts';
import { AnnouncementNotice } from './announcement-notice.tsx';
import { followSource } from '../follow-source.ts';
import styles from './notice-column.module.css';

interface NoticeColumnProps extends NoticeSources {
  readonly cinematic: Cinematic;
  readonly notices: readonly Notice[];
  readonly children: SolidElement;
  readonly onFade: (notice: Announcement) => void;
}

const NOTICE_SPACING = 74;
const FEWEST_BEFORE_CROWDED = 4;
const CROWDED_SHARE = 0.65;
const NO_NOTICES: ReadonlySet<Notice> = new Set();

export const NoticeColumn = (props: NoticeColumnProps) => {
  const [column, setColumn] = createSignal<HTMLDivElement | undefined>(undefined, { ownedWrite: true });
  const [slotCount, setSlotCount] = createSignal(Number.POSITIVE_INFINITY);
  const hasCinemaBar = followSource(props.cinematic, ({ rules }) => rules !== undefined);
  onSettled(() => {
    const element = column();
    const observer = new ResizeObserver(([measured]) => {
      if (measured) setSlotCount(Math.max(1, Math.floor(measured.contentRect.height / NOTICE_SPACING)));
    });
    if (element) observer.observe(element);
    return () => observer.disconnect();
  });
  const placed = createMemo(() => props.notices.slice(0, slotCount()));
  const crowdedOut = createMemo((): ReadonlySet<Notice> | Promise<ReadonlySet<Notice>> => {
    const notices = placed();
    const limit = Math.ceil(Math.max(FEWEST_BEFORE_CROWDED, slotCount() * CROWDED_SHARE));
    if (notices.length <= limit) return NO_NOTICES;
    return import('./find-crowded-out.ts').then(({ findCrowdedOut }) => findCrowdedOut(notices, limit));
  });
  return (
    <div ref={setColumn} class={[styles['column'], hasCinemaBar() && styles['belowCinemaBar']]}>
      {props.children}
      <For each={placed()}>
        {(notice) => (
          <AnnouncementNotice
            notice={notice}
            controls={props.controls}
            badges={props.badges}
            isCrowdedOut={crowdedOut().has(notice)}
            onFade={() => props.onFade(notice)}
          />
        )}
      </For>
    </div>
  );
};
