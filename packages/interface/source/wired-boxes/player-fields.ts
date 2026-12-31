import { ownWords } from '../wired-fields/field-text.ts';
import type { FieldOption } from '../wired-fields/option-rows.tsx';
import { type FormOptions, menu, menuOf } from '../wired-fields/plain-fields.tsx';
import { textModes } from '../wired-fields/text-modes.tsx';
import { textBox } from '../wired-fields/text-fields.tsx';
import type { WiredForm } from '../wired-panel/wired-form.ts';

const NAMED_EFFECTS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 53, 64, 65, 89, 92, 162, 186,
] as const;
const NO_EFFECT = 0;
const OF_FURNITURE = -1;
const LONGEST_GROUP_NUMBER = 10;

const nameEffect = (id: number): FieldOption => {
  if (id === NO_EFFECT) return { value: id, title: 'wiredfurni.params.user_effect.none' };
  const known = NAMED_EFFECTS.find((effect) => effect === id);
  return { value: id, title: known === undefined ? ownWords(`${id}`) : `fx_${known}` };
};

const listEffects: FormOptions<number> = ({ box }) =>
  box.suggestions.effectIds.flatMap((id) =>
    id === NO_EFFECT
      ? [nameEffect(id), { value: OF_FURNITURE, title: 'wiredfurni.params.user_effect.from_fx_furniture' }]
      : [nameEffect(id)],
  );

const listGroups: FormOptions<number> = ({ box, settings }) => {
  const groups = box.suggestions.groups.map(({ id, name }) => ({ value: id, title: ownWords(name) }));
  if (groups.length === 0) return [{ value: 0, title: 'wiredfurni.params.group.none' }];
  const [chosen] = settings().numbers;
  return groups.some(({ value }) => value === chosen)
    ? groups
    : [{ value: 0, title: 'wiredfurni.params.group.select' }, ...groups];
};

export const hasEffectFurniture = (form: WiredForm): boolean => form.readNumber(1) === 1;

export const effectChoice = menuOf('wiredfurni.params.user_effect.selection', listEffects, {
  read: (form) => (hasEffectFurniture(form) ? OF_FURNITURE : form.readNumber(0)),
  write: (form, chosen) => form.change({ numbers: chosen === OF_FURNITURE ? [NO_EFFECT, 1] : [chosen, 0] }),
});

export const groupNumber = menu('wiredfurni.params.group.owned', 0, listGroups);

export const groupChoice = textModes('wiredfurni.params.groupselection', [
  { title: 'wiredfurni.params.grouptype.0' },
  {
    title: ownWords('Group with this number'),
    field: textBox('wiredfurni.tooltip.group', { longest: LONGEST_GROUP_NUMBER }),
  },
]);
