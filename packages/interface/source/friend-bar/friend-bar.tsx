import type { RoomVisit } from '@volt/world';
import { createEffect, createSignal, type Element as SolidElement, onCleanup } from 'solid-js';
import { FoldArrow } from '../fold-arrow/fold-arrow.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { IS_TOUCH } from '../is-phone.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { slideAlong } from '../slide-along.ts';
import styles from './friend-bar.module.css';
import { FriendTabs } from './friend-tabs.tsx';
import { FriendTools } from './friend-tools.tsx';

interface FriendBarProps {
  readonly controls: Pick<HotelControls, 'badges' | 'friends' | 'preferences' | 'profile' | 'progress'>;
  readonly children: SolidElement;
  readonly phase: RoomVisit['phase'];
  readonly onFindFriends: () => void;
}

const ARRIVAL_PAUSE_MILLISECONDS = 1000;
const BUTTONS_WIDTH = IS_TOUCH ? 220 : 166;
const ARROWS_WIDTH = IS_TOUCH ? 94 : 64;
const TAB_WIDTH = 130;

const countTabs = (width: number): number => Math.max(0, Math.floor((width - BUTTONS_WIDTH) / TAB_WIDTH));

const measureCapacity = () => {
  const [width, setWidth] = createSignal(0);
  const observer = new ResizeObserver(([measured]) => {
    setWidth(measured?.contentRect.width ?? 0);
  });
  onCleanup(() => observer.disconnect());
  return {
    observe: (bar: HTMLElement): void => observer.observe(bar),
    tabCapacity: () => countTabs(width()),
    pagedCapacity: () => countTabs(width() - ARROWS_WIDTH),
  };
};

export const FriendBar = (props: FriendBarProps) => {
  const [hasArrived, setHasArrived] = createSignal(false);
  const { observe, pagedCapacity, tabCapacity } = measureCapacity();
  const isFolded = followSource(props.controls.preferences.preferences, ({ hasFriendBar }) => !hasFriendBar);
  let bar: HTMLElement | undefined;
  const turn = (): void => {
    if (bar) slideAlong(bar, () => props.controls.preferences.commands.showFriendBar(isFolded()));
  };

  createEffect(
    () => props.phase === 'inside' || props.phase === 'outside',
    (isSettled) => {
      if (!isSettled) return undefined;
      const timer = setTimeout(() => setHasArrived(true), ARRIVAL_PAUSE_MILLISECONDS);
      return () => clearTimeout(timer);
    },
  );

  return (
    <div
      ref={(element) => {
        bar = element;
        observe(element);
      }}
      class={styles['bar']}
      data-part="friend-bar"
    >
      <FriendTools controls={props.controls.friends} onFindFriends={props.onFindFriends}>
        {props.children}
      </FriendTools>
      <LoadedPanel when={hasArrived() && pagedCapacity() > 0 && !isFolded()}>
        <FriendTabs capacity={tabCapacity()} pagedCapacity={pagedCapacity()} controls={props.controls} />
      </LoadedPanel>
      <FoldArrow
        side="end"
        label={isFolded() ? 'Show online friends' : 'Hide online friends'}
        isFolded={isFolded()}
        onPress={turn}
      />
    </div>
  );
};
