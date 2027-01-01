const EMOJI = /(?:\p{RGI_Emoji}|\p{Emoji_Presentation})(?:\u200D\p{Emoji}\uFE0F?)*|[\uFE0F\u20E3\p{Surrogate}]/gv;

export const removeEmoji = (words: string): string => words.replaceAll(EMOJI, '');
