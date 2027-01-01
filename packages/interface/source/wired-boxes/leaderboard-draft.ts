import { type Ranking, RANKING_FACTS, RANKING_LENGTHS, type RankingPlace } from '@volt/world';
import { createEffect, createMemo, onCleanup } from 'solid-js';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { readColumns } from './leaderboard-columns.ts';
import { readNames, suggestName } from './leaderboard-names.tsx';
import { NUMBERS, PARTS } from './leaderboard-record.ts';

const NO_CHOICE = '0';

const readPlace = (form: WiredForm): RankingPlace => ({
  x: form.readNumber(NUMBERS.tileX),
  y: form.readNumber(NUMBERS.tileY),
  shift: form.readNumber(NUMBERS.shift),
  altitude: form.readNumber(NUMBERS.altitude),
});

const writePlace = (form: WiredForm, { altitude, shift, x, y }: RankingPlace): void => {
  const numbers = [...form.settings().numbers];
  numbers.splice(NUMBERS.tileX, 4, x, y, shift, altitude);
  form.change({ numbers });
};

const readDraft = (form: WiredForm): Omit<Ranking, 'revision'> | undefined => {
  const stack = form.box.suggestions.leaderboard;
  if (!stack) return undefined;
  const names = readNames(form);
  const choices = stack.variables.map(({ id, name }) => ({ variableId: id, name: names.get(id) ?? suggestName(name) }));
  return {
    id: stack.rankingId,
    title: form.readPart(PARTS.title),
    description: form.readPart(PARTS.description),
    place: readPlace(form),
    columns: readColumns(form).map(({ name, type, width }) => ({
      fact: RANKING_FACTS[type] ?? 'value',
      title: name,
      width,
    })),
    choices,
    firstVariableId: choices[0]?.variableId ?? NO_CHOICE,
    pageSize: RANKING_LENGTHS[form.readNumber(NUMBERS.pageLength)] ?? RANKING_LENGTHS[0],
  };
};

export const leaderboardDraft: WiredField = (props) => {
  const draft = createMemo(() => readDraft(props.form));
  createEffect(draft, (ranking) => {
    props.form.controls.wiredRoom.rankingEdit.showDraft(
      ranking && { ranking, onMove: (place) => writePlace(props.form, place) },
    );
  });
  onCleanup(() => props.form.controls.wiredRoom.rankingEdit.showDraft(undefined));
  return undefined;
};
