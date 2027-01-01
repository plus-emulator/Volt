import { createEffect, createMemo, createSignal, Loading, onSettled } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { followSource } from '../follow-source.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { SearchRow } from '../search-row/search-row.tsx';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './request-field.module.css';

interface BadgeRequestProps {
  readonly controls: BadgeControls;
  readonly chosenCode: string;
  readonly onChoose: (badgeCode: string) => void;
}

const CELL_SIZE = 44;
const CELL_GAP = 1;

export const BadgeRequest = (props: BadgeRequestProps) => {
  const readText = useWindowTexts();
  const etchedField = useEtchedField();
  const { badges, commands, loadDescriber, locateBadge } = props.controls;
  const owned = followSource(badges, (source) => source.owned);
  const describer = createMemo(() => loadDescriber());
  const [needle, setNeedle] = createSignal('');
  const shownBadges = createMemo(() =>
    (owned() ?? []).filter(({ code }) => {
      const { text, title } = describer()(code);
      return `${code} ${title} ${text}`.toLowerCase().includes(needle());
    }),
  );
  createEffect(
    () => shownBadges().some(({ code }) => code === props.chosenCode),
    (isShown) => {
      if (!isShown) props.onChoose('');
    },
  );
  onSettled(() => {
    if (!badges.owned) commands.requestOwned();
  });
  return (
    <div class={[styles['badges'], etchedField]}>
      <SearchRow label={readText('generic.search')} onSearch={(text) => setNeedle(text.trim().toLowerCase())} />
      <Loading>
        <VirtualGrid entries={shownBadges()} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE} cellGap={CELL_GAP}>
          {(badge) => (
            <IconCell
              title={describer()(badge().code).title}
              label={describer()(badge().code).title}
              iconUrl={locateBadge(badge().code)}
              isSelected={badge().code === props.chosenCode}
              onSelect={() => props.onChoose(badge().code)}
            />
          )}
        </VirtualGrid>
      </Loading>
    </div>
  );
};
