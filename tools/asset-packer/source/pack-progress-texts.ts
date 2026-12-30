import { packTexts } from './pack-message-texts.ts';
import type { JsonObject } from './read-json.ts';

const SUBJECT_PATTERN =
  /^(dailytask\.[^.]+|reward_track\.[^.]+(?:\.task\.[^.]+)?|talent\.track\.[a-z]+\.level\.\d+|campaign\.calendar\.[^.]+|quests\.[^.]+)\.(?:name|title)$/;
const QUEST_PATTERN = /^(quests\.[^.]+(?:\.[^.]+)?)\.name$/;

const packSubjects = (texts: JsonObject, pattern: RegExp): string => {
  const findText = (subject: string, fields: readonly string[]): string => {
    const text = fields.map((field) => texts[`${subject}.${field}`]).find((found) => typeof found === 'string');
    return (text ?? '').replaceAll(/<[^>]*>|\s+/g, ' ').trim();
  };
  return Object.keys(texts)
    .flatMap((key) => pattern.exec(key)?.[1] ?? [])
    .map((subject) =>
      [
        subject,
        findText(subject, ['name', 'title']),
        findText(subject, ['desc', 'description']),
        findText(subject, ['hint', 'hint.desc']),
        findText(subject, ['completed']),
      ].join('\t'),
    )
    .join('\n');
};

export const packProgressTexts = (texts: JsonObject): string =>
  [packSubjects(texts, SUBJECT_PATTERN), packTexts(texts, /^achievements\.(?:details|categories)\./)].join('\n');

export const packQuestTexts = (texts: JsonObject): string => packSubjects(texts, QUEST_PATTERN);
