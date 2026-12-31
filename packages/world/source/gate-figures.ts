export type GateGender = 'M' | 'F';

const FACELESS_HEAD = 'hd-99999-99999';

const PLAIN_CLOTHES: Readonly<Record<GateGender, string>> = { M: 'lg-270-62', F: 'ch-630-62.lg-695-62' };

export const readGateFigure = (furnitureState: string, gender: GateGender): string => {
  const [male = '', female = ''] = furnitureState.split(',');
  const garments = (gender === 'M' ? male : female)
    .split('.')
    .filter((garment) => garment && !garment.startsWith('hd'));
  return [FACELESS_HEAD, garments.join('.') || PLAIN_CLOTHES[gender]].join('.');
};
