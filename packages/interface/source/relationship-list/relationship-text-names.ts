import { RELATIONSHIPS } from '@volt/world';

export const SHOWN_RELATIONSHIPS = RELATIONSHIPS.filter((relationship) => relationship !== 'none');

export const RELATIONSHIP_TEXT_NAMES = { heart: 'heart', smile: 'smile', skull: 'bobba' } as const;
