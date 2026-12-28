interface ArtFrame {
  readonly artCode: string;
  readonly frameNumber: number;
}

type PartFrames = Readonly<Record<string, readonly ArtFrame[]>>;

const chooseArt = (artCode: string, ...frameNumbers: readonly number[]): readonly ArtFrame[] =>
  frameNumbers.map((frameNumber) => ({ artCode, frameNumber }));

const dressArm = (side: 'l' | 'r', sleeveFrames: readonly ArtFrame[]): PartFrames => ({
  [`${side}s`]: sleeveFrames,
  [`${side}c`]: sleeveFrames,
  [`mc${side}`]: sleeveFrames,
});

const FRAMES_BY_ART_CODE: Readonly<Record<string, PartFrames>> = {
  respect: dressArm('l', chooseArt('wav', 0, 1)),
  sig: dressArm('l', chooseArt('wav', 0)),
  blw: {
    ...dressArm('r', chooseArt('drk', 0)),
    ey: [...chooseArt('std', 0), ...chooseArt('eyb', 0)],
    fc: [...chooseArt('std', 0), ...chooseArt('blw', 0)],
  },
  lgh: {
    ...dressArm('r', chooseArt('drk', 0)),
    rh: chooseArt('blw', 0),
    fc: chooseArt('sml', 0),
  },
};

export const findArtFrame = (artCode: string, partType: string, frameNumber: number): ArtFrame => {
  const frames = FRAMES_BY_ART_CODE[artCode]?.[partType] ?? [];
  return frames[frameNumber % frames.length] ?? { artCode, frameNumber };
};
