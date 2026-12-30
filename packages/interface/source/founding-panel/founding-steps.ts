import type { GroupFormPage } from '../group-form/group-form-page.ts';

export const FOUNDING_PAGES: readonly GroupFormPage[] = ['identity', 'badge', 'colors', 'final'];

export const findStep = (index: number): GroupFormPage => FOUNDING_PAGES[index] ?? 'identity';
