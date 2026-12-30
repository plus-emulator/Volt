let highestLayer = 0;

export const claimHighestLayer = (): number => {
  highestLayer += 1;
  return highestLayer;
};

export const raiseLayer = (layer: number): number => (layer === highestLayer ? layer : claimHighestLayer());
