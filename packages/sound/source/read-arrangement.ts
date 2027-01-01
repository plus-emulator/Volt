export const BEAT_SECONDS = 2;
const MOST_CLIPS = 1200;
const MOST_SAMPLES = 100;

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

const limitSamples = (clips: readonly Clip[]): readonly Clip[] => {
  const sampleIds = new Set(clips.map(({ sampleId }) => sampleId));
  const keptIds = new Set([...sampleIds].slice(0, MOST_SAMPLES));
  return clips.filter(({ sampleId }) => keptIds.has(sampleId));
};

export const readArrangement = (arrangement: string): readonly Clip[] => {
  const clips = arrangement
    .split(':')
    .filter((_part, index) => index % 2 === 1)
    .flatMap(readClips)
    .filter(({ endsAt, sampleId, startsAt }) => sampleId > 0 && endsAt > startsAt);
  return limitSamples(clips.slice(0, MOST_CLIPS));
};
