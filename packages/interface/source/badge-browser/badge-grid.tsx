import type { Badge } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { BadgeDescriber } from '../badge-controls.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import type { NewThingsControls } from '../new-things-controls.ts';
import { putNewFirst } from '../put-new-first.ts';
import { viewNewThings } from '../view-new-things.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import styles from './badge-grid.module.css';

const CELL_SIZE = matchMedia('(pointer: coarse)').matches ? 48 : 42;

interface BadgeGridProps {
  readonly badges: readonly Badge[];
  readonly newThings: NewThingsControls;
  readonly chosenCode: string | undefined;
  readonly describe: BadgeDescriber;
  readonly locateBadge: (code: string) => string;
  readonly notice: string;
  readonly onChoose: (code: string) => void;
}

export const BadgeGrid = (props: BadgeGridProps) => {
  const newCodes = viewNewThings(props.newThings, 'badge');
  const badges = createMemo(() => putNewFirst(props.badges, ({ code }) => newCodes().has(code)));
  return (
    <Show when={props.badges.length > 0} fallback={<p class={styles['notice']}>{props.notice}</p>}>
      <Well>
        <VirtualGrid entries={badges()} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
          {(badge) => (
            <IconCell
              title={props.describe(badge().code).title}
              label={props.describe(badge().code).title}
              iconUrl={props.locateBadge(badge().code)}
              isNew={newCodes().has(badge().code)}
              isSelected={badge().code === props.chosenCode}
              onSelect={() => props.onChoose(badge().code)}
            />
          )}
        </VirtualGrid>
      </Well>
    </Show>
  );
};
