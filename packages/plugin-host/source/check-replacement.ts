const LONGEST_SOURCE = 4000;
const LONGEST_REPLACEMENT = 8000;
const MOST_GROWTH = 5;
const SPARE_LENGTH = 40;

const LETTER = /\p{L}/u;
const TAG = /<[^<>]*>/g;
const OPENED_TAG = /<[a-z/!?]/i;
const TEXT_LOOKUP = /\$\{/;
const HIDDEN_START = /^[\s\p{C}]+/u;
const COMMAND = /^(?:[/:\\]|event:)/i;
const LONE_ADDRESS = /^(?:[a-z][a-z\d+.-]*:\S|www\.)\S*$/i;
const ADDRESS = /(?:[a-z][a-z\d+.-]{0,20}:\/\/|www\.|event:|javascript:|data:)[^\s<>"]*[^\s<>".,;:!?)]/gi;
const CODE = /^(?=\S*[/_])\S+$/;
const UNSEEN = /[^\P{C}\n\r\t\u200C\u200D]/gu;
const LINE_BREAK = /[\n\r\t\u2028\u2029]/g;
const CHARACTER_REFERENCE = /&#?\w+;?/g;
const PLAIN_REFERENCES = new Set(['&amp;', '&lt;', '&gt;', '&quot;', '&apos;', '&nbsp;', '&#39;']);
const PARAMETER = /%(?=([\w.-]+)%)/g;
const FORMS = /%\{(\w+)\|([^}]*)\}/g;
const FORMS_START = /%\{/g;
const FORM_AMOUNT = /%%/g;

const count = (text: string, pattern: RegExp): number => text.match(pattern)?.length ?? 0;

const listTags = (text: string): string => (text.match(TAG) ?? []).join('');

const listParameters = (text: string): string => {
  const parameters = Array.from(text.matchAll(PARAMETER), ([, name = '']) => name);
  const forms = Array.from(text.matchAll(FORMS), ([, name, words = '']) => `${name}|${words.split('|').length}`);
  return [...parameters, ...forms].toSorted((first, second) => first.localeCompare(second)).join('\n');
};

const isMarkupComplete = (text: string): boolean => {
  const tags = text.match(TAG) ?? [];
  const isEveryTagWhole = tags.every((tag) => count(tag, /"/g) % 2 === 0 && count(tag, /'/g) % 2 === 0);
  return isEveryTagWhole && !OPENED_TAG.test(text.replaceAll(TAG, ''));
};

const hasCommand = (text: string): boolean => {
  const seen = text.replace(HIDDEN_START, '');
  return COMMAND.test(seen) || LONE_ADDRESS.test(seen) || TEXT_LOOKUP.test(seen);
};

const hasOnlyKnown = (source: string, replacement: string, pattern: RegExp): boolean => {
  const known = new Set(source.match(pattern));
  return (replacement.match(pattern) ?? []).every((found) => known.has(found) || PLAIN_REFERENCES.has(found));
};

type SourceCheck = (source: string) => boolean;
type ReplacementCheck = (source: string, replacement: string) => boolean;

const SOURCE_CHECKS: readonly SourceCheck[] = [
  (source) => source.length <= LONGEST_SOURCE,
  (source) => LETTER.test(source) && !CODE.test(source),
  (source) => !hasCommand(source),
  isMarkupComplete,
  (source) => count(source, FORMS_START) === count(source, FORMS),
];

const hasNoMore =
  (pattern: RegExp): ReplacementCheck =>
  (source, replacement) =>
    count(replacement, pattern) <= count(source, pattern);

const REPLACEMENT_CHECKS: readonly ReplacementCheck[] = [
  (_source, replacement) => replacement.trim() !== '' && !hasCommand(replacement),
  (source, replacement) => replacement.length <= source.length * MOST_GROWTH + SPARE_LENGTH,
  (_source, replacement) => replacement.length <= LONGEST_REPLACEMENT && isMarkupComplete(replacement),
  (source, replacement) => listTags(replacement) === listTags(source),
  (source, replacement) => listParameters(replacement) === listParameters(source),
  hasNoMore(FORMS_START),
  hasNoMore(FORM_AMOUNT),
  hasNoMore(UNSEEN),
  hasNoMore(LINE_BREAK),
  (source, replacement) => hasOnlyKnown(source, replacement, ADDRESS),
  (source, replacement) => hasOnlyKnown(source, replacement, CHARACTER_REFERENCE),
];

export const isReplaceable = (source: string): boolean => SOURCE_CHECKS.every((isPassed) => isPassed(source));

export const isReplacementFor = (source: string, replacement: string): boolean =>
  REPLACEMENT_CHECKS.every((isPassed) => isPassed(source, replacement));
