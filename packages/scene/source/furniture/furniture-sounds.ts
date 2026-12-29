import type { PositionedFurniture } from './compose-furniture.ts';
import type { FurnitureArt } from './furniture-art.ts';

export interface PlayedSound {
  readonly sampleId: number;
  readonly speed: number;
}

const SEMITONES_PER_TILE = 2;
const SEMITONES_PER_OCTAVE = 12;

const findSpeed = (height: number): number => {
  const semitones = height * SEMITONES_PER_TILE;
  const wrapped = semitones > SEMITONES_PER_OCTAVE ? Math.min(0, semitones - 2 * SEMITONES_PER_OCTAVE - 1) : semitones;
  return 2 ** (wrapped / SEMITONES_PER_OCTAVE);
};

export class FurnitureSounds {
  readonly #listeners = new Set<(sound: PlayedSound) => void>();

  subscribe(listener: (sound: PlayedSound) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  readonly follow = ({ position }: PositionedFurniture, { sound }: FurnitureArt): void => {
    if (!sound) return;
    const speed = sound.hasRisingPitch ? findSpeed(position.z) : 1;
    for (const listener of this.#listeners) listener({ sampleId: sound.sampleId, speed });
  };
}
