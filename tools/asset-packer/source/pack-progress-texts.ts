import type { JsonObject } from './read-json.ts';

const SUBJECT_PATTERN =
  /^(dailytask\.[^.]+|reward_track\.[^.]+(?:\.task\.[^.]+)?|talent\.track\.[a-z]+\.level\.\d+|campaign\.calendar\.[^.]+|perk\.[^.]+|quests\.[^.]+)\.(?:name|title)$|^(talent\.track\.task\.action\.[a-z]+\.\w+)\.description$/;
const QUEST_PATTERN = /^(quests\.[^.]+(?:\.[^.]+)?)\.name$/;

const packSubjects = (texts: JsonObject, pattern: RegExp): string => {
  const findText = (subject: string, fields: readonly string[]): string => {
    const text = fields.map((field) => texts[`${subject}.${field}`]).find((found) => typeof found === 'string');
    return (text ?? '').replaceAll(/<[^>]*>|\s+/g, ' ').trim();
  };
  return Object.keys(texts)
    .flatMap((key) => pattern.exec(key)?.slice(1).find(Boolean) ?? [])
    .map((subject) =>
      [
        subject,
        findText(subject, ['name', 'title']),
        findText(subject, ['desc', 'description']),
        findText(subject, ['hint', 'hint.desc', 'info']),
        findText(subject, ['completed']),
        findText(subject, ['searchtag']),
      ].join('\t'),
    )
    .join('\n');
};

export const packProgressTexts = (texts: JsonObject): string => packSubjects(texts, SUBJECT_PATTERN);

export const packQuestTexts = (texts: JsonObject): string => packSubjects(texts, QUEST_PATTERN);
