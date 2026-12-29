import type { RoomVisit } from '@volt/world';
import { createEffect, createSignal, type Element as SolidElement, lazy, onCleanup, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { BarDivider } from '../bar-divider/bar-divider.tsx';
import { FoldArrow } from '../fold-arrow/fold-arrow.tsx';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomView } from '../room-view.ts';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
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
const IS_COARSE = matchMedia('(pointer: coarse)').matches;
const BUTTONS_WIDTH = IS_COARSE ? 220 : 190;
const ARROWS_WIDTH = IS_COARSE ? 94 : 64;
const TAB_WIDTH = 130;

export const FriendBar = (props: FriendBarProps) => {
  const [hasArrived, setHasArrived] = createSignal(false);
  const [tabCapacity, setTabCapacity] = createSignal(0);
  const [isFolded, setIsFolded] = createSignal(false);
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
      <BarDivider />
      {props.children}
      <ToolbarButton
        icon={<ArtIcon name="find-friends" title="Find friends" />}
        title="Find friends"
        onPress={props.onFindFriends}
      />
      <ConversationsButton controls={props.controls} />
      <Show when={hasArrived() && tabCapacity() > 0 && !isFolded()}>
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
      <FoldArrow
        side="end"
        label={isFolded() ? 'Show online friends' : 'Hide online friends'}
        isFolded={isFolded()}
        onPress={() => setIsFolded(!isFolded())}
      />
    </div>
  );
};
