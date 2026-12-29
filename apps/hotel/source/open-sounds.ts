import type { RoomScene } from '@volt/scene';
import type { Announcements, Music, Preferences, Room, SoundCues } from '@volt/world';
import type { HotelSettings } from './hotel-settings.ts';
import { SongConductor } from './song-conductor.ts';

interface SoundSources {
  readonly announcements: Announcements;
  readonly furnitureSounds: RoomScene['furnitureSounds'];
  readonly music: Music;
  readonly preferences: Preferences;
  readonly room: Room;
  readonly settings: HotelSettings;
  readonly soundCues: SoundCues;
}

const GESTURES = ['pointerup', 'keydown'] as const;

const waitForGesture = (): Promise<void> =>
  new Promise((resolve) => {
    const waiting = new AbortController();
    const finish = (): void => {
      waiting.abort();
      resolve();
    };
    for (const gesture of GESTURES) addEventListener(gesture, finish, { capture: true, signal: waiting.signal });
  });

export const openSounds = async (sources: SoundSources): Promise<void> => {
  const { announcements, furnitureSounds, music, preferences, room, settings, soundCues } = sources;
  furnitureSounds.subscribe((sound) => soundCues.give({ kind: 'sample', channel: 'furniture', ...sound }));
  await waitForGesture();
  const { SoundPlayer } = await import('@volt/sound');
  const player = new SoundPlayer(settings);
  const changeVolumes = (): void => player.changeVolumes(preferences.volumes);
  changeVolumes();
  preferences.subscribe(changeVolumes);
  soundCues.subscribe((cue) => {
    void player.play(cue);
  });
  room.subscribe(({ kind }) => {
    if (kind === 'cleared') player.leaveRoom();
  });
  new SongConductor({ announcements, music, preferences, player }).follow();
};
