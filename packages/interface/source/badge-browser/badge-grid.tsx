import type { Badge } from '@volt/world';
import { Show } from 'solid-js';
import type { BadgeDescriber } from '../badge-controls.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import styles from './badge-grid.module.css';

const CELL_SIZE = 48;

interface BadgeGridProps {
  readonly badges: readonly Badge[];
  readonly chosenCode: string | undefined;
  readonly describe: BadgeDescriber;
  readonly locateBadge: (code: string) => string;
  readonly notice: string;
  readonly onChoose: (code: string) => void;
}

export const BadgeGrid = (props: BadgeGridProps) => (
  <Show when={props.badges.length > 0} fallback={<p class={styles['notice']}>{props.notice}</p>}>
    <Well>
      <VirtualGrid entries={props.badges} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
        {(badge) => (
          <IconCell
            title={props.describe(badge().code).title}
            label={props.describe(badge().code).title}
            iconUrl={props.locateBadge(badge().code)}
            isSelected={badge().code === props.chosenCode}
            onSelect={() => props.onChoose(badge().code)}
          />
        )}
      </VirtualGrid>
    </Well>
  </Show>
);
