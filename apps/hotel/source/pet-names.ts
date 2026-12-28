export const loadPetNames = async (url: string): Promise<readonly string[]> =>
  (await (await fetch(url)).text()).split('\n');
