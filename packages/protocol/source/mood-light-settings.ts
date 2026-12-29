import type { PacketReader } from './packet-reader.ts';

interface MoodLightPreset {
  readonly number: number;
  readonly coverage: number;
  readonly color: string;
  readonly intensity: number;
}

export interface MoodLightSettings {
  readonly presetNumber: number;
  readonly presets: readonly MoodLightPreset[];
}

const readPreset = (reader: PacketReader): MoodLightPreset => ({
  number: reader.readInteger(),
  coverage: reader.readInteger(),
  color: reader.readString(),
  intensity: reader.readInteger(),
});

export const readMoodLightSettings = (reader: PacketReader): MoodLightSettings => {
  const presetCount = reader.readInteger();
  return {
    presetNumber: reader.readInteger(),
    presets: Array.from({ length: presetCount }, () => readPreset(reader)),
  };
};
