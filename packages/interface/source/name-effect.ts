export const nameEffect = (titles: ReadonlyMap<string, string>, effectId: number): string =>
  titles.get(`fx_${effectId}`) ?? `Effect ${effectId}`;
