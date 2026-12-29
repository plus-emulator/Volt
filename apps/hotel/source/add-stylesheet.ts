export const addStylesheet = (url: string): void => {
  const sheet = document.createElement('link');
  sheet.rel = 'stylesheet';
  sheet.href = url;
  document.head.append(sheet);
};
