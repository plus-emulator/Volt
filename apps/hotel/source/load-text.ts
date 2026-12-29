const readText = async (url: string): Promise<string> => {
  const response = await fetch(url);
  const isPage = response.headers.get('content-type')?.startsWith('text/html');
  if (!response.ok || isPage) throw new Error(`${url} is missing, the server answered ${response.status}`);
  return response.text();
};

let failureCount = 0;

export const countTextFailures = (): number => failureCount;

export const loadText = async (url: string): Promise<string> => {
  try {
    return await readText(url);
  } catch (error) {
    reportError(error);
    failureCount += 1;
    return '';
  }
};
