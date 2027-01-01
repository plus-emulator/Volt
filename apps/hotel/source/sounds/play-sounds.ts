import { SoundPlayer } from '@volt/sound';
import type { SoundSources } from './open-sounds.ts';
import { SongConductor } from './song-conductor.ts';

export const playSounds = (context: AudioContext, sources: SoundSources): void => {
  const { music, preferences, room, session, settings, soundCues } = sources;
  const player = new SoundPlayer(context, settings);
  const changeVolumes = (): void => player.changeVolumes(preferences.volumes);
  changeVolumes();
  preferences.subscribe(changeVolumes);
  soundCues.subscribe((cue) => {
    void player.play(cue);
  });
  room.subscribe(({ kind }) => {
    if (kind === 'cleared') player.leaveRoom();
  });
  new SongConductor({ ...music, announcements: session.announcements, preferences, player }).follow();
};
