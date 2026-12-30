import { readFigureRules } from '../figure-panel/figure-rules.ts';

export const isClubOutfit = (rulesText: string, clothes: string): boolean => {
  const rules = readFigureRules(rulesText);
  return clothes.split('.').some((garment) => {
    const [type = '', id = ''] = garment.split('-');
    return rules.get(type)?.garments.some((rule) => rule.id === Number(id) && rule.isClubOnly) ?? false;
  });
};
