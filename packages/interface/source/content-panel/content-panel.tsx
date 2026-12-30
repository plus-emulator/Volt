import type { FurnitureContent } from '@volt/world';
import { lazy, Match, Switch } from 'solid-js';
import { CreditsPanel } from '../credits-panel/credits-panel.tsx';
import { FriendLockPanel } from '../friend-lock-panel/friend-lock-panel.tsx';
import { GiftPanel } from '../gift-panel/gift-panel.tsx';
import { MoodLightPanel } from '../mood-light-panel/mood-light-panel.tsx';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { MysteryBoxPanel } from '../mystery-box-panel/mystery-box-panel.tsx';
import { NotePanel } from '../note-panel/note-panel.tsx';
import { OpenedGiftPanel } from '../opened-gift-panel/opened-gift-panel.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PetPackagePanel } from '../pet-package-panel/pet-package-panel.tsx';
import type { RoomControls } from '../room-controls.ts';
import { TrophyPanel } from '../trophy-panel/trophy-panel.tsx';

const LivePanels = lazy(() => import('../live-panels/live-panels.tsx'), { export: 'LivePanels' });
const WorkbenchPanel = lazy(() => import('../workbench-panel/workbench-panel.tsx'), { export: 'WorkbenchPanel' });

const STAR_PATH = 'Quests/ach_receive_star.png';

interface ContentPanelProps {
  readonly content: FurnitureContent;
  readonly controls: RoomControls;
  readonly canBuild: boolean;
}

type ContentOfKind<Kind extends FurnitureContent['kind']> = Extract<FurnitureContent, { readonly kind: Kind }>;

const hasKind = <Kind extends FurnitureContent['kind']>(
  content: FurnitureContent,
  kind: Kind,
): content is ContentOfKind<Kind> => content.kind === kind;

export const ContentPanel = (props: ContentPanelProps) => {
  loadPanelArt('furniture');
  const { building, contents, player, room } = props.controls;
  const { close } = contents.contents;
  const find = <Kind extends FurnitureContent['kind']>(kind: Kind): ContentOfKind<Kind> | undefined =>
    hasKind(props.content, kind) ? props.content : undefined;
  return (
    <>
      <Switch>
        <Match when={find('note')}>
          {(note) => <NotePanel note={note()} canWrite={props.canBuild} controls={contents} />}
        </Match>
        <Match when={find('trophy')}>
          {(trophy) => <TrophyPanel trophy={trophy()} building={building} controls={contents} />}
        </Match>
        <Match when={find('moodLight')}>
          {(moodLight) => <MoodLightPanel moodLight={moodLight()} room={room} controls={contents} />}
        </Match>
        <Match when={find('credits')}>{(offer) => <CreditsPanel offer={offer()} controls={contents} />}</Match>
        <Match when={find('gift')}>{(gift) => <GiftPanel gift={gift()} controls={contents} />}</Match>
        <Match when={find('openedGift')}>
          {(gift) => (
            <OpenedGiftPanel gift={gift()} building={building} onGiveBack={contents.giveBack} onClose={close} />
          )}
        </Match>
        <Match when={find('friendLock')}>{(lock) => <FriendLockPanel lock={lock()} controls={contents} />}</Match>
        <Match when={find('mysteryBox')}>
          {(box) => (
            <MysteryBoxPanel
              isOwn={room.floorFurniture.get(box().furnitureId)?.ownerId === player.details?.id}
              keys={contents.readMysteryKeys()}
              starUrl={contents.locateImage(STAR_PATH)}
              onRelease={contents.releaseMysteryBox}
            />
          )}
        </Match>
        <Match when={find('petPackage')}>
          {(petPackage) => <PetPackagePanel petPackage={petPackage()} controls={contents} />}
        </Match>
      </Switch>
      <LoadedPanel when={find('workbench')}>
        {(workbench) => <WorkbenchPanel workbench={workbench()} controls={props.controls} />}
      </LoadedPanel>
      <LoadedPanel when={find('live')}>
        {(live) => <LivePanels content={live()} controls={props.controls} canBuild={props.canBuild} onClose={close} />}
      </LoadedPanel>
    </>
  );
};
