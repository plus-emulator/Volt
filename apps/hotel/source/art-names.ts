export const loadArtNames = async (url: string): Promise<readonly string[]> =>
  (await (await fetch(url)).text()).split('\n');
