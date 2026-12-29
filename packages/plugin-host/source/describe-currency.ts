import { findPointsName, locatePointsImage } from '@volt/interface';
import type { Currency } from '@volt/plugin-api';

export const describeCurrency = (locateImage: (path: string) => string, pointsType: number): Currency => ({
  name: findPointsName(pointsType),
  imageUrl: locateImage(locatePointsImage(pointsType)),
});
