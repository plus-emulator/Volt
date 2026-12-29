export type GateGender = 'M' | 'F';

export const readGateFigure = (furnitureState: string, gender: GateGender): string => {
  const [male = '', female = ''] = furnitureState.split(',');
  return gender === 'M' ? male : female;
};
