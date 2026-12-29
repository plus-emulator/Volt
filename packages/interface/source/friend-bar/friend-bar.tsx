import type { RoomVisit } from '@volt/world';
import { createEffect, createSignal, type Element as SolidElement, lazy, onCleanup, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomView } from '../room-view.ts';
import { ConversationsButton } from './conversations-button.tsx';
import styles from './friend-bar.module.css';

const FriendTabs = lazy(() => import('./friend-tabs.tsx'), { export: 'FriendTabs' });

interface FriendBarProps {
  readonly controls: FriendsControls;
  readonly children: SolidElement;
  readonly phase: RoomVisit['phase'];
  readonly progress: ProgressControls;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onFindFriends: () => void;
  readonly onOpenProfile: (accountId: number) => void;
}

const ARRIVAL_PAUSE_MILLISECONDS = 1000;
const BUTTONS_WIDTH = 106;
const ARROWS_WIDTH = matchMedia('(pointer: coarse)').matches ? 94 : 64;
const TAB_WIDTH = 130;

export const FriendBar = (props: FriendBarProps) => {
  const [hasArrived, setHasArrived] = createSignal(false);
  const [tabCapacity, setTabCapacity] = createSignal(0);
  const observer = new ResizeObserver(([measured]) => {
    const width = measured?.contentRect.width ?? 0;
    setTabCapacity(Math.max(0, Math.floor((width - BUTTONS_WIDTH - ARROWS_WIDTH) / TAB_WIDTH)));
  });
  onCleanup(() => observer.disconnect());

  createEffect(
    () => props.phase === 'inside' || props.phase === 'outside',
    (isSettled) => {
      if (!isSettled) return undefined;
      const timer = setTimeout(() => setHasArrived(true), ARRIVAL_PAUSE_MILLISECONDS);
      return () => clearTimeout(timer);
    },
  );

  return (
    <div ref={(bar) => observer.observe(bar)} class={styles['bar']}>
      {props.children}
      <ConversationsButton controls={props.controls} />
      <Show when={hasArrived() && tabCapacity() > 0}>
        <LoadedPanel>
          <FriendTabs
            capacity={tabCapacity()}
            controls={props.controls}
            progress={props.progress}
            loadPortrait={props.loadPortrait}
            onFindFriends={props.onFindFriends}
            onOpenProfile={props.onOpenProfile}
          />
        </LoadedPanel>
      </Show>
    </div>
  );
};
