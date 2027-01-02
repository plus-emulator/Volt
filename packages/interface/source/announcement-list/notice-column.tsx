import type { Announcement, Notice } from '@volt/world';
import {
  type Accessor,
  createEffect,
  createMemo,
  createSignal,
  type Element as SolidElement,
  Errored,
  For,
  lazy,
  Loading,
  onSettled,
} from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { NoticeBox } from './notice-box.tsx';
import styles from './notice-column.module.css';

const DescribedNotice = lazy(() => import('./described-notice.tsx'), { export: 'DescribedNotice' });

interface NoticeColumnProps {
  readonly controls: Pick<HotelControls, 'announcements' | 'badges' | 'campaigns' | 'links' | 'progress' | 'wiredRoom'>;
  readonly notices: readonly Notice[];
  readonly children: SolidElement;
  readonly onFade: (notice: Announcement) => void;
}

const NOTICE_SPACING = 74;
const NEVER_CROWDED = 4;

const measureSlots = (column: Accessor<Element | undefined>): Accessor<number> => {
  const [slotCount, setSlotCount] = createSignal(Number.POSITIVE_INFINITY);
  onSettled(() => {
    const element = column();
    const observer = new ResizeObserver(([measured]) => {
      if (measured) setSlotCount(Math.max(1, Math.floor(measured.contentRect.height / NOTICE_SPACING)));
    });
    if (element) observer.observe(element);
    return () => observer.disconnect();
  });
  return slotCount;
};

const followCrowding = (
  placed: Accessor<readonly Notice[]>,
  slotCount: Accessor<number>,
): Accessor<ReadonlySet<Notice>> => {
  const [crowdedOut, setCrowdedOut] = createSignal<ReadonlySet<Notice>>(new Set());
  createEffect(
    () => [placed(), slotCount()] as const,
    ([notices, slots]) => {
      if (notices.length <= NEVER_CROWDED) return;
      import('./find-crowded-out.ts').then(
        ({ findCrowdedOut }) => setCrowdedOut(findCrowdedOut(notices, slots)),
        reportError,
      );
    },
  );
  return crowdedOut;
};

export const NoticeColumn = (props: NoticeColumnProps) => {
  const [column, setColumn] = createSignal<HTMLDivElement | undefined>(undefined, { ownedWrite: true });
  const slotCount = measureSlots(column);
  const hasCinemaBar = followSource(props.controls.wiredRoom.snapshot.cinematic, ({ rules }) => rules !== undefined);
  const placed = createMemo(() => props.notices.slice(0, slotCount()));
  const crowdedOut = followCrowding(placed, slotCount);
  return (
    <div ref={setColumn} class={[styles['column'], hasCinemaBar() && styles['belowCinemaBar']]}>
      {props.children}
      <For each={placed()}>
        {(notice) => {
          const leave = (): void => props.onFade(notice);
          if (notice.kind === 'notice') {
            return (
              <NoticeBox
                message={notice.text}
                imageUrl={notice.imageUrl}
                onPress={notice.onPress}
                isCrowdedOut={crowdedOut().has(notice)}
                onFade={leave}
              />
            );
          }
          return (
            <Errored
              fallback={(error) => {
                reportError(error());
                leave();
                return undefined;
              }}
            >
              <Loading>
                <DescribedNotice
                  content={notice}
                  controls={props.controls}
                  isCrowdedOut={crowdedOut().has(notice)}
                  onFade={leave}
                />
              </Loading>
            </Errored>
          );
        }}
      </For>
    </div>
  );
};
