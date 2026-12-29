const LINE_BREAK = /\r\n?|\\r|<br\s*\/?>/gi;
const UNCLOSED_BRACKET = /<(?![^<>]*>)/g;

export const readPlainText = (markup = ''): string => {
  const text = markup.replaceAll(LINE_BREAK, '\n').replaceAll(UNCLOSED_BRACKET, '&lt;');
  return new DOMParser().parseFromString(text, 'text/html').body.textContent.trim();
};
