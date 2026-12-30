import type { GroupWord } from '../group-words/group-words.ts';
import type { GroupFormPage } from './group-form-page.ts';

const PAGE_STEPS: Readonly<Record<GroupFormPage, number>> = { identity: 1, badge: 2, colors: 3, final: 4 };
const SETTINGS_STEP = 5;
const PICTURES = ['identity', 'badge', 'colors', 'ready', 'ready'];

const FOUNDING_WORDS: readonly (readonly [caption: string, description: string])[] = [
  ['Group Identity', 'Describe Your Group Here'],
  ["Create Your Group's Badge", 'Wear it with pride :)'],
  ['Select Group Colors', 'These colors can be used to customize your Group furniture'],
  ['Ready to Go!', 'Purchase your Group'],
];
const EDITING_WORDS: readonly (readonly [caption: string, description: string])[] = [
  ['Group Identity', 'Modify your Group identity'],
  ['Group Badge', 'Redesign your Group Badge'],
  ['Group Colors', 'Select new Group colors'],
  ['', ''],
  ['Group Settings', "Modify your Group's type"],
];

export const findStepNumber = (page: GroupFormPage, isEditing: boolean): number =>
  page === 'final' && isEditing ? SETTINGS_STEP : PAGE_STEPS[page];

export const findStepPicture = (step: number): string => `guilds/group_UI_${PICTURES[step - 1] ?? 'ready'}.png`;

export const readStepWords = (word: GroupWord, step: number, isEditing: boolean) => {
  const [caption = '', description = ''] = (isEditing ? EDITING_WORDS : FOUNDING_WORDS)[step - 1] ?? [];
  const prefix = isEditing ? 'group.edit.tab' : 'group.create.step';
  return {
    caption: word(`${prefix}caption.${step}`, caption),
    description: word(`${prefix}desc.${step}`, description),
  };
};
