export const GROUP_FORM_PAGES = ['identity', 'badge', 'colors', 'final'] as const;

export type GroupFormPage = (typeof GROUP_FORM_PAGES)[number];

export const findGroupFormPage = (step: number): GroupFormPage => GROUP_FORM_PAGES[step] ?? 'identity';
