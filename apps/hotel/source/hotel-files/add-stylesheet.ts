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

export const keepStylesheetReady = async (url: string): Promise<void> => {
  const hint = document.createElement('link');
  const { promise, resolve } = Promise.withResolvers<void>();
  hint.addEventListener('load', () => resolve());
  hint.rel = hint.relList.supports('prefetch') ? 'prefetch' : 'preload';
  hint.as = 'style';
  hint.fetchPriority = 'low';
  hint.href = url;
  document.head.append(hint);
  await promise;
};
