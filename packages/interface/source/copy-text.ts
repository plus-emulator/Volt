export const copyText = (text: string): void => {
  const browser: Partial<Navigator> = navigator;
  void browser.clipboard?.writeText(text).catch(() => undefined);
};
