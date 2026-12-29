import type { Badge } from '@volt/world';
import { createMemo, createSignal, Loading, onSettled, Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { followSource } from '../follow-source.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './badge-browser.module.css';
import { BadgeCommands } from './badge-commands.tsx';
import { WornBadges } from './worn-badges.tsx';

const CELL_SIZE = 48;

interface BadgeBrowserProps {
  readonly accountId: number;
  readonly controls: BadgeControls;
}

export const BadgeBrowser = (props: BadgeBrowserProps) => {
  const { badges, loadDescriber, locateBadge, requestOwned } = props.controls;
  const [searchText, setSearchText] = createSignal('');
  const [chosenCode, setChosenCode] = createSignal<string | undefined>();
  const owned = followSource(badges, (source) => source.owned);
  const slots = followSource(badges, (source) => source.findWorn(props.accountId));
  const describer = createMemo(() => loadDescriber());
  const isWorn = ({ code }: Badge): boolean => slots().some((badge) => badge?.code === code);
  const isFound = ({ code }: Badge): boolean =>
    `${describer()(code).title} ${code}`.toLowerCase().includes(searchText().trim().toLowerCase());
  const shownBadges = createMemo(() => (owned() ?? []).filter((badge) => !isWorn(badge) && isFound(badge)));
  const chosenBadge = createMemo(() => owned()?.find(({ code }) => code === chosenCode()));

  onSettled(() => {
    if (!badges.owned) requestOwned();
  });

  return (
    <div class={styles['browser']}>
      <WornBadges slots={slots()} chosenCode={chosenCode()} locateBadge={locateBadge} onChoose={setChosenCode} />
      <TextField type="search" label="Search badges" onInput={setSearchText} />
      <div class={styles['badges']}>
        <Loading>
          <Show
            when={shownBadges().length > 0}
            fallback={<p class={styles['notice']}>{owned() ? 'No other badges.' : 'Loading your badges…'}</p>}
          >
            <VirtualGrid entries={shownBadges()} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
              {(badge) => (
                <IconCell
                  title={describer()(badge().code).title}
                  label={describer()(badge().code).title}
                  iconUrl={locateBadge(badge().code)}
                  isSelected={badge().code === chosenCode()}
                  onSelect={() => setChosenCode(badge().code)}
                />
              )}
            </VirtualGrid>
          </Show>
        </Loading>
      </div>
      <Loading>
        <Show when={chosenBadge()}>
          {(badge) => <BadgeCommands badge={badge()} slots={slots()} controls={props.controls} />}
        </Show>
      </Loading>
    </div>
  );
};
