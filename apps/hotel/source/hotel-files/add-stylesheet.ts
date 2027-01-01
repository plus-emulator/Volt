const addedUrls = new Set<string>();

export const addStylesheet = (url: string): void => {
  if (addedUrls.has(url)) return;
  addedUrls.add(url);
  const sheet = document.createElement('link');
  sheet.rel = 'stylesheet';
  sheet.href = url;
  document.head.append(sheet);
};
