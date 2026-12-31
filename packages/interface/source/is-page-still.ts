const stillPage = matchMedia('(prefers-reduced-motion: reduce)');

export const isPageStill = (): boolean => stillPage.matches;
