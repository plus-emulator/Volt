type WordsField = Pick<
  HTMLTextAreaElement,
  'focus' | 'maxLength' | 'selectionEnd' | 'selectionStart' | 'setRangeText' | 'setSelectionRange' | 'value'
>;

const hasRoom = (field: WordsField, added: number): boolean => field.value.length + added <= field.maxLength;

export const insertWords = (field: WordsField, words: string): void => {
  const { selectionEnd, selectionStart } = field;
  if (!hasRoom(field, words.length - (selectionEnd - selectionStart))) return;
  field.setRangeText(words, selectionStart, selectionEnd, 'end');
  field.focus();
};

export const toggleTag = (field: WordsField, tag: string): void => {
  const { selectionEnd, selectionStart, value } = field;
  const [opener, closer] = [`[${tag}]`, `[/${tag}]`];
  const chosen = value.slice(selectionStart, selectionEnd);
  const isTagged = value.slice(0, selectionStart).endsWith(opener) && value.slice(selectionEnd).startsWith(closer);
  if (!isTagged && !hasRoom(field, opener.length + closer.length)) return;
  const start = isTagged ? selectionStart - opener.length : selectionStart + opener.length;
  if (isTagged) field.setRangeText(chosen, start, selectionEnd + closer.length);
  else field.setRangeText(`${opener}${chosen}${closer}`, selectionStart, selectionEnd);
  field.setSelectionRange(start, start + chosen.length);
  field.focus();
};
