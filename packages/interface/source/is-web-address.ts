const WEB_PROTOCOLS = new Set(['http:', 'https:']);

export const isWebAddress = (link: string): boolean => URL.canParse(link) && WEB_PROTOCOLS.has(new URL(link).protocol);
