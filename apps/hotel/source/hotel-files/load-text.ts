const readText = async (url: string): Promise<string> => {
  const response = await fetch(url);
  const isPage = response.headers.get('content-type')?.startsWith('text/html');
  if (!response.ok || isPage) throw new Error(`${url} is missing, the server answered ${response.status}`);
  return response.text();
};

let failureCount = 0;

export const countTextFailures = (): number => failureCount;

const readOrReport = async (url: string): Promise<string> => {
  try {
    return await readText(url);
  } catch (error) {
    reportError(error);
    failureCount += 1;
    return '';
  }
};

const startedTexts = new Map<string, Promise<string>>();

export const startLoadingText = (url: string): void => {
  startedTexts.set(url, readOrReport(url));
};

export const loadText = async (url: string): Promise<string> => {
  const started = startedTexts.get(url);
  startedTexts.delete(url);
  return (await started) || readOrReport(url);
};
