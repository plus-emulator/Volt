import { createMemo, createSignal, Loading, onSettled } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { followSource } from '../follow-source.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { SearchRow } from '../search-row/search-row.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './request-field.module.css';

interface BadgeRequestProps {
  readonly controls: BadgeControls;
  readonly onChange: (badgeCode: string) => void;
}

const CELL_SIZE = 47;

export const BadgeRequest = (props: BadgeRequestProps) => {
  const readText = useWindowTexts();
  const { badges, loadDescriber, locateBadge, requestOwned } = props.controls;
  const owned = followSource(badges, (source) => source.owned);
  const describer = createMemo(() => loadDescriber());
  const [needle, setNeedle] = createSignal('');
  const [chosenCode, setChosenCode] = createSignal('');
  const shownBadges = createMemo(() =>
    (owned() ?? []).filter(({ code }) => {
      const { text, title } = describer()(code);
      return `${code} ${title} ${text}`.toLowerCase().includes(needle());
    }),
  );
  onSettled(() => {
    if (!badges.owned) requestOwned();
  });
  return (
    <div class={styles['badges']}>
      <SearchRow label={readText('generic.search')} onSearch={(text) => setNeedle(text.trim().toLowerCase())} />
      <Loading>
        <VirtualGrid entries={shownBadges()} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
          {(badge) => (
            <IconCell
              title={describer()(badge().code).title}
              label={describer()(badge().code).title}
              iconUrl={locateBadge(badge().code)}
              isSelected={badge().code === chosenCode()}
              onSelect={() => {
                setChosenCode(badge().code);
                props.onChange(badge().code);
              }}
            />
          )}
        </VirtualGrid>
      </Loading>
    </div>
  );
};
