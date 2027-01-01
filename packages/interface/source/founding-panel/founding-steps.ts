import { GROUP_FORM_PAGES, type GroupFormPage } from '../group-form/group-form-page.ts';

export const findStep = (index: number): GroupFormPage => GROUP_FORM_PAGES[index] ?? 'identity';
