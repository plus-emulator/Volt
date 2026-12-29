export interface MoodLightPreset {
  readonly number: number;
  readonly isForSurfacesOnly: boolean;
  readonly color: number;
  readonly intensity: number;
}

export interface MoodLight {
  readonly isOn: boolean;
  readonly preset: MoodLightPreset;
}

const MOOD_LIGHT_STATE = /^([12]),(\d+),([12]),#([\da-f]{6}),(\d+)$/i;
const CHOSEN = '2';

export const readMoodLight = (furnitureState: string): MoodLight | undefined => {
  const parts = MOOD_LIGHT_STATE.exec(furnitureState);
  if (!parts) return undefined;
  const [, power, presetNumber, coverage, color, intensity] = parts;
  return {
    isOn: power === CHOSEN,
    preset: {
      number: Number(presetNumber),
      isForSurfacesOnly: coverage === CHOSEN,
      color: Number(`0x${color}`),
      intensity: Number(intensity),
    },
  };
};
