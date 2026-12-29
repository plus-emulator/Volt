export const BEAT_SECONDS = 2;

export interface Clip {
  readonly sampleId: number;
  readonly startsAt: number;
  readonly endsAt: number;
}

const readClips = (track: string): readonly Clip[] => {
  let endsAt = 0;
  return track.split(';').map((clip) => {
    const [sampleId = 0, beats = 0] = clip.split(',').map((digits) => Number.parseInt(digits, 10) || 0);
    const startsAt = endsAt;
    endsAt += beats * BEAT_SECONDS;
    return { sampleId, startsAt, endsAt };
  });
};

export const readArrangement = (arrangement: string): readonly Clip[] =>
  arrangement
    .split(':')
    .filter((_part, index) => index % 2 === 1)
    .flatMap(readClips)
    .filter(({ endsAt, sampleId, startsAt }) => sampleId > 0 && endsAt > startsAt);
