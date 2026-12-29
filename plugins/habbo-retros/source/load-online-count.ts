const ONLINE_COUNT = /"online(?:Count)?"\s*:\s*(\d+)/;

export const locateOnlineCount = (): string => new URL('/api/online-count', location.href).href;

export const loadOnlineCount = async (): Promise<string | undefined> => {
  try {
    const response = await fetch(locateOnlineCount(), { redirect: 'error', credentials: 'omit' });
    return response.ok ? ONLINE_COUNT.exec(await response.text())?.[1] : undefined;
  } catch {
    return undefined;
  }
};
