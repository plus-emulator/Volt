const FULL_ADDRESS = /^\s*https?:\/\//i;

export const isWebAddress = (link: string): boolean => {
  if (!FULL_ADDRESS.test(link) || !URL.canParse(link)) return false;
  const { password, username } = new URL(link);
  return !username && !password;
};
