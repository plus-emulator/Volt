const WEB_PROTOCOLS = ['http:', 'https:'];
const SOCKET_PROTOCOLS = [...WEB_PROTOCOLS, 'ws:', 'wss:'];
const NAMED_HOST = /^https?:\/\//i;

const isAddressWith =
  (protocols: readonly string[]) =>
  (value: unknown): value is string => {
    if (typeof value !== 'string' || !URL.canParse(value, location.href)) return false;
    const { password, protocol, username } = new URL(value, location.href);
    return protocols.includes(protocol) && username === '' && password === '';
  };

export const isWebAddress = isAddressWith(WEB_PROTOCOLS);

export const isSocketAddress = isAddressWith(SOCKET_PROTOCOLS);

export const isFullWebAddress = (address: string): boolean => NAMED_HOST.test(address) && isWebAddress(address);
