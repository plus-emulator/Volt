import type { Badge } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { BadgeDescriber } from '../badge-controls.ts';
import { FRAMED_SIZE } from '../icon-cell/framed-size.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import type { NewThingsControls } from '../new-things-controls.ts';
import { putNewFirst } from '../put-new-first.ts';
import { viewNewThings } from '../view-new-things.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './badge-grid.module.css';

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
  const { firstIds, markSeen, newIds } = viewNewThings(props.newThings, 'badge');
  const badges = createMemo(() => putNewFirst(props.badges, ({ code }) => firstIds().has(code)));
  return (
    <Show when={props.badges.length > 0} fallback={<p class={styles['notice']}>{props.notice}</p>}>
      <VirtualGrid entries={badges()} cellWidth={FRAMED_SIZE} cellHeight={FRAMED_SIZE}>
        {(badge) => (
          <IconCell
            title={props.describe(badge().code).title}
            label={props.describe(badge().code).title}
            iconUrl={props.locateBadge(badge().code)}
            isFramed
            isNew={newIds().has(badge().code)}
            isSelected={badge().code === props.chosenCode}
            onSelect={() => {
              props.onChoose(badge().code);
              markSeen([badge().code]);
            }}
          />
        )}
      </VirtualGrid>
    </Show>
  );
};
