import type { FloorFurniture } from './furniture.ts';

interface BadgeDisplay {
  readonly badgeCode: string;
  readonly ownerName: string;
  readonly date: string;
}

export const readBadgeDisplay = ({ texts }: Pick<FloorFurniture, 'texts'>): BadgeDisplay => {
  const [, badgeCode = '', ownerName = '', date = ''] = texts;
  return { badgeCode, ownerName, date };
};
