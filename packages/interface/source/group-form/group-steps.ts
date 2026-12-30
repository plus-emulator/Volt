import type { TextReader } from '../window-texts.tsx';
import type { GroupFormPage } from './group-form-page.ts';

const PAGE_STEPS: Readonly<Record<GroupFormPage, number>> = { identity: 1, badge: 2, colors: 3, final: 4 };
const SETTINGS_STEP = 5;
const PICTURES = ['identity', 'badge', 'colors', 'ready', 'ready'];

export const findStepNumber = (page: GroupFormPage, isEditing: boolean): number =>
  page === 'final' && isEditing ? SETTINGS_STEP : PAGE_STEPS[page];

export const findStepPicture = (step: number): string => `guilds/group_UI_${PICTURES[step - 1] ?? 'ready'}.png`;

export const readStepWords = (word: TextReader, step: number, isEditing: boolean) => {
  const prefix = isEditing ? 'group.edit.tab' : 'group.create.step';
  return {
    caption: word(`${prefix}caption.${step}`),
    description: word(`${prefix}desc.${step}`),
  };
};
