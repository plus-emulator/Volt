import type { RoomVisit } from '@volt/world';
import { createEffect, createSignal, type Element as SolidElement, onCleanup } from 'solid-js';
import { FoldArrow } from '../fold-arrow/fold-arrow.tsx';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { slideAlong } from '../slide-along.ts';
import styles from './friend-bar.module.css';
import { FriendTabs } from './friend-tabs.tsx';
import { FriendTools } from './friend-tools.tsx';

interface FriendBarProps {
  readonly controls: FriendsControls;
  readonly children: SolidElement;
  readonly phase: RoomVisit['phase'];
  readonly preferences: PreferenceControls;
  readonly progress: ProgressControls;
  readonly onFindFriends: () => void;
  readonly onOpenProfile: (accountId: number) => void;
}

const ARRIVAL_PAUSE_MILLISECONDS = 1000;
const IS_COARSE = matchMedia('(pointer: coarse)').matches;
const BUTTONS_WIDTH = IS_COARSE ? 220 : 166;
const ARROWS_WIDTH = IS_COARSE ? 94 : 64;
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
  const isFolded = followSource(props.preferences.preferences, ({ hasFriendBar }) => !hasFriendBar);
  let bar: HTMLElement | undefined;
  const turn = (): void => {
    if (bar) slideAlong(bar, () => props.preferences.showFriendBar(isFolded()));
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
    >
      <FriendTools controls={props.controls} onFindFriends={props.onFindFriends}>
        {props.children}
      </FriendTools>
      <LoadedPanel when={hasArrived() && pagedCapacity() > 0 && !isFolded()}>
        <FriendTabs
          capacity={tabCapacity()}
          pagedCapacity={pagedCapacity()}
          controls={props.controls}
          progress={props.progress}
          onOpenProfile={props.onOpenProfile}
        />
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
