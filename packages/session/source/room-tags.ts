export const MOST_TAGS = 2;
const LONGEST_TAG = 30;

export const shortenTag = (tag: string): string => tag.slice(0, LONGEST_TAG);

export const boundRoomTags = (tags: readonly string[]): readonly string[] => tags.slice(0, MOST_TAGS).map(shortenTag);
