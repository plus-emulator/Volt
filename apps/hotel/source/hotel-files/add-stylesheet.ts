const addedUrls = new Set<string>();

export const addStylesheet = (url: string, priority: HTMLLinkElement['fetchPriority'] = 'auto'): void => {
  if (addedUrls.has(url)) return;
  addedUrls.add(url);
  const sheet = document.createElement('link');
  sheet.rel = 'stylesheet';
  sheet.fetchPriority = priority;
  sheet.href = url;
  document.head.append(sheet);
};

export const keepStylesheetReady = (url: string): void => {
  const hint = document.createElement('link');
  hint.rel = 'prefetch';
  hint.as = 'style';
  hint.href = url;
  document.head.append(hint);
};
