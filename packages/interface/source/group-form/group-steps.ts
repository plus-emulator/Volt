import type { TextReader } from '../window-texts.tsx';
import type { GroupFormPage } from './group-form-page.ts';

export const FOUNDING_STEPS = { identity: 1, badge: 2, colors: 3, final: 4 } as const;
const PICTURES: Readonly<Record<GroupFormPage, string>> = {
  identity: 'identity',
  badge: 'badge',
  colors: 'colors',
  final: 'ready',
};

export const EDITING_STEPS = { identity: 1, badge: 2, colors: 3, final: 5 } as const;

export const findStepPicture = (page: GroupFormPage): string => `guilds/group_UI_${PICTURES[page]}.png`;

export const readStepWords = (readText: TextReader, page: GroupFormPage, isEditing: boolean) =>
  isEditing
    ? {
        caption: readText(`group.edit.tabcaption.${EDITING_STEPS[page]}`),
        description: readText(`group.edit.tabdesc.${EDITING_STEPS[page]}`),
      }
    : {
        caption: readText(`group.create.stepcaption.${FOUNDING_STEPS[page]}`),
        description: readText(`group.create.stepdesc.${FOUNDING_STEPS[page]}`),
      };
