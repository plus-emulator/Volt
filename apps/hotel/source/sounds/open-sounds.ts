import type { MusicControls } from '@volt/interface';
import type { RoomScene } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import type { Preferences, Room, SoundCues } from '@volt/world';
import { announceSongs } from './announce-songs.ts';
import type { HotelSettings } from '../hotel-files/hotel-settings.ts';
import type { playSounds } from './play-sounds.ts';
import type { SongPreviewer } from './song-previewer.ts';

export interface HotelMusic extends MusicControls {
  readonly commands: HotelSession['music'];
  readonly previewer: SongPreviewer;
}

export interface SoundSources {
  readonly furnitureSounds: RoomScene['furnitureSounds'];
  readonly music: HotelMusic;
  readonly preferences: Preferences;
  readonly room: Room;
  readonly session: Pick<HotelSession, 'announcements'>;
  readonly settings: HotelSettings;
  readonly soundCues: SoundCues;
}

const GESTURES = ['pointerup', 'keydown'] as const;
const FRAMES_PER_SECOND = 44_100;
const RETRY_MILLISECONDS = 10_000;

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

const loadPlaySounds = async (): Promise<typeof playSounds> => {
  try {
    return (await import('./play-sounds.ts')).playSounds;
  } catch (error) {
    reportError(error);
    await new Promise((resolve) => setTimeout(resolve, RETRY_MILLISECONDS));
    return waitForGesture(loadPlaySounds);
  }
};

export const openSounds = async (sources: SoundSources): Promise<void> => {
  const { furnitureSounds, music, session, soundCues } = sources;
  furnitureSounds.subscribe((sound) => soundCues.give({ kind: 'sample', channel: 'furniture', ...sound }));
  announceSongs(music, session.announcements);
  const context = await waitForGesture(startAudio);
  const play = await loadPlaySounds();
  play(context, sources);
};
