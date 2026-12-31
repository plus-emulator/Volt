import type { Badge } from '@volt/world';
import { createMemo, createSignal, onSettled } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { type BadgeQuery, findBadges } from './find-badges.ts';

interface BadgeSources {
  readonly accountId: number;
  readonly controls: BadgeControls;
}

export const createBadgeChoice = (props: BadgeSources) => {
  const readText = useWindowTexts();
  const { badges, loadDescriber, requestOwned } = props.controls;
  const [query, setQuery] = createSignal<BadgeQuery>({ text: '', kind: 'all', rarity: 'all' });
  const owned = followSource(badges, (source) => source.owned);
  const slots = followSource(badges, (source) => source.findWorn(props.accountId));
  const describer = createMemo(() => loadDescriber());
  const isWorn = ({ code }: Badge): boolean => slots().some((badge) => badge?.code === code);
  const shownBadges = createMemo(() =>
    findBadges(owned() ?? [], query(), describer()).filter((badge) => !isWorn(badge)),
  );
  const writeNotice = (): string => {
    const { kind, rarity, text } = query();
    if (!owned()) return 'Loading your badges…';
    if (owned()?.length === 0) return readText('inventory.effects.defaultdescription');
    return text !== '' || kind !== 'all' || rarity !== 'all' ? readText('inventory.search.notfound') : '';
  };
  const [chosenCode, setChosenCode] = createSignal<string | undefined>(
    (current?: string) => current ?? shownBadges()[0]?.code,
  );
  const chosenBadge = createMemo(() => owned()?.find(({ code }) => code === chosenCode()));

  onSettled(() => {
    if (!badges.owned) requestOwned();
  });

  return { chosenBadge, chosenCode, describer, query, setChosenCode, setQuery, shownBadges, slots, writeNotice };
};
