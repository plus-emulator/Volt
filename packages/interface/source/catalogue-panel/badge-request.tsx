import { createMemo, createSignal, Loading, onSettled, Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { followSource } from '../follow-source.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './request-field.module.css';

interface BadgeRequestProps {
  readonly controls: BadgeControls;
  readonly onChange: (badgeCode: string) => void;
}

const CELL_SIZE = 48;

export const BadgeRequest = (props: BadgeRequestProps) => {
  const { badges, loadDescriber, locateBadge, requestOwned } = props.controls;
  const owned = followSource(badges, (source) => source.owned);
  const describer = createMemo(() => loadDescriber());
  const [chosenCode, setChosenCode] = createSignal('');
  onSettled(() => {
    if (!badges.owned) requestOwned();
  });
  return (
    <div class={styles['badges']}>
      <Loading>
        <Show when={owned()?.length} fallback={<p>{owned() ? 'You own no badges.' : 'Loading your badges…'}</p>}>
          <VirtualGrid entries={owned() ?? []} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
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
        </Show>
      </Loading>
    </div>
  );
};
