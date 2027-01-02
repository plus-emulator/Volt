import { Match, Switch } from 'solid-js';
import { CreditsPanel } from '../credits-panel/credits-panel.tsx';
import { FriendLockPanel } from '../friend-lock-panel/friend-lock-panel.tsx';
import { MoodLightPanel } from '../mood-light-panel/mood-light-panel.tsx';
import { NotePanel } from '../note-panel/note-panel.tsx';
import { PoleNotePanel } from '../note-panel/pole-note-panel.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PetPackagePanel } from '../pet-package-panel/pet-package-panel.tsx';
import { RentableSpacePanel } from '../rentable-space-panel/rentable-space-panel.tsx';
import { TrophyPanel } from '../trophy-panel/trophy-panel.tsx';
import { BoxPanels } from './box-panels.tsx';
import { createContentFinder } from './create-content-finder.ts';
import { type ContentPanelProps, LoadedContent } from './loaded-content.tsx';

export const ContentPanel = (props: ContentPanelProps) => {
  loadPanelArt('furniture');
  const { contents, room } = props.controls;
  const find = createContentFinder(() => props.content);
  return (
    <>
      <Switch fallback={<BoxPanels content={props.content} controls={props.controls} />}>
        <Match when={find('note')}>
          {(note) => <NotePanel note={note()} canWrite={props.canBuild} room={room} controls={contents} />}
        </Match>
        <Match when={find('poleNote')}>{(note) => <PoleNotePanel note={note()} controls={contents} />}</Match>
        <Match when={find('trophy')}>{(trophy) => <TrophyPanel trophy={trophy()} controls={contents} />}</Match>
        <Match when={find('moodLight')}>
          {(moodLight) => <MoodLightPanel moodLight={moodLight()} room={room} controls={contents} />}
        </Match>
        <Match when={find('credits')}>{(offer) => <CreditsPanel offer={offer()} controls={contents} />}</Match>
        <Match when={find('friendLock')}>{(lock) => <FriendLockPanel lock={lock()} controls={props.controls} />}</Match>
        <Match when={find('rentableSpace')}>
          {(space) => <RentableSpacePanel space={space()} controls={props.controls} />}
        </Match>
        <Match when={find('petPackage')}>
          {(petPackage) => <PetPackagePanel petPackage={petPackage()} controls={props.controls} />}
        </Match>
      </Switch>
      <LoadedContent {...props} />
    </>
  );
};
