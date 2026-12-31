import { readFigureRules } from '../figure-panel/figure-rules.ts';

export const isClubOutfit = (rulesText: string, clothes: string): boolean => {
  const rules = readFigureRules(rulesText);
  return clothes.split('.').some((garment) => {
    const [type = '', ...ids] = garment.split('-');
    const [garmentId, ...colorIds] = ids.map(Number);
    const rule = rules.get(type);
    const isClubGarment = rule?.garments.some(({ id, isClubOnly }) => isClubOnly && id === garmentId) ?? false;
    return isClubGarment || (rule?.colors.some(({ id, isClubOnly }) => isClubOnly && colorIds.includes(id)) ?? false);
  });
};
