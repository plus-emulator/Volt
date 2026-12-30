const WEB_PROTOCOLS = new Set(['http:', 'https:']);

export const isWebAddress = (link: string): boolean => {
  if (!URL.canParse(link)) return false;
  const { password, protocol, username } = new URL(link);
  return WEB_PROTOCOLS.has(protocol) && !username && !password;
};
