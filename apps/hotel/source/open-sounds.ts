import type { RoomScene } from '@volt/scene';
import type { Announcements, Music, Preferences, Room, SoundCues } from '@volt/world';
import { announceSongs } from './announce-songs.ts';
import type { HotelSettings } from './hotel-settings.ts';

export interface SoundSources {
  readonly announcements: Announcements;
  readonly furnitureSounds: RoomScene['furnitureSounds'];
  readonly music: Music;
  readonly preferences: Preferences;
  readonly room: Room;
  readonly settings: HotelSettings;
  readonly soundCues: SoundCues;
}

const GESTURES = ['pointerup', 'keydown'] as const;
const FRAMES_PER_SECOND = 44_100;

const waitForGesture = <Result>(act: () => Result | Promise<Result>): Promise<Result> =>
  new Promise((resolve) => {
    const waiting = new AbortController();
    const finish = (): void => {
      waiting.abort();
      resolve(act());
    };
    for (const gesture of GESTURES) addEventListener(gesture, finish, { capture: true, signal: waiting.signal });
  });

const startAudio = (): AudioContext => {
  const context = new AudioContext({ sampleRate: FRAMES_PER_SECOND });
  void context.resume();
  return context;
};

export const openSounds = async (sources: SoundSources): Promise<void> => {
  const { announcements, furnitureSounds, music, soundCues } = sources;
  furnitureSounds.subscribe((sound) => soundCues.give({ kind: 'sample', channel: 'furniture', ...sound }));
  announceSongs(music, announcements);
  const context = await waitForGesture(startAudio);
  const { playSounds } = await import('./play-sounds.ts');
  playSounds(context, sources);
};
