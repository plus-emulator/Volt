import { type Ranking, RANKING_FACTS, RANKING_LENGTHS, type RankingPlace } from '@volt/world';
import { createEffect, createMemo, onCleanup } from 'solid-js';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { readColumns } from './leaderboard-columns.ts';
import { readNames, suggestName } from './leaderboard-names.tsx';

const TITLE = 0;
const DESCRIPTION = 1;
const PLACE = 10;
const PAGE_LENGTH = 18;
const NO_CHOICE = '0';

const readPlace = (form: WiredForm): RankingPlace => ({
  x: form.readNumber(PLACE),
  y: form.readNumber(PLACE + 1),
  shift: form.readNumber(PLACE + 2),
  altitude: form.readNumber(PLACE + 3),
});

const writePlace = (form: WiredForm, { altitude, shift, x, y }: RankingPlace): void => {
  const numbers = [...form.settings().numbers];
  numbers.splice(PLACE, 4, x, y, shift, altitude);
  form.change({ numbers });
};

const readDraft = (form: WiredForm): Omit<Ranking, 'revision'> | undefined => {
  const stack = form.box.suggestions.leaderboard;
  if (!stack) return undefined;
  const names = readNames(form);
  const choices = stack.variables.map(({ id, name }) => ({ variableId: id, name: names.get(id) ?? suggestName(name) }));
  return {
    id: stack.rankingId,
    title: form.readPart(TITLE),
    description: form.readPart(DESCRIPTION),
    place: readPlace(form),
    columns: readColumns(form).map(({ name, type, width }) => ({
      fact: RANKING_FACTS[type] ?? 'value',
      title: name,
      width,
    })),
    choices,
    firstVariableId: choices[0]?.variableId ?? NO_CHOICE,
    pageSize: RANKING_LENGTHS[form.readNumber(PAGE_LENGTH)] ?? RANKING_LENGTHS[0],
  };
};

export const leaderboardDraft: WiredField = (props) => {
  const draft = createMemo(() => readDraft(props.form));
  createEffect(draft, (ranking) => {
    props.form.showRankingDraft(ranking && { ranking, onMove: (place) => writePlace(props.form, place) });
  });
  onCleanup(() => props.form.showRankingDraft(undefined));
  return undefined;
};
