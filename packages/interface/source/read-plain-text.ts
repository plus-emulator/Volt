const LINE_BREAK = /\r\n?|\\r|<br\s*\/?>/gi;

export const readPlainText = (markup = ''): string => {
  const { body } = new DOMParser().parseFromString(markup.replaceAll(LINE_BREAK, '\n'), 'text/html');
  return body.textContent.trim();
};
