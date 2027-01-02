import type { CompetitionEntry } from '@volt/world';
import { createMemo, For, Loading, Show } from 'solid-js';
import type { CampaignControls } from '../campaign-controls.ts';
import styles from './competition-card.module.css';

interface FurnitureProps {
  readonly describe: CampaignControls['describeFurniture'];
}

const RequiredItem = (props: FurnitureProps & { readonly className: string; readonly isPlaced: boolean }) => {
  const description = createMemo(() => props.describe(props.className));
  return (
    <li class={styles['item']} data-is-placed={props.isPlaced ? '' : undefined}>
      <Loading>
        <Show when={description()}>
          {(item) => <img src={item().iconUrl} alt={item().title} title={item().title} />}
        </Show>
      </Loading>
    </li>
  );
};

export const RequiredFurniture = (props: FurnitureProps & { readonly entry: CompetitionEntry }) => (
  <Show when={props.entry.stage === 'furnitureMissing'}>
    <ul class={styles['items']}>
      <For each={props.entry.requiredClassNames}>
        {(className) => (
          <RequiredItem
            className={className}
            describe={props.describe}
            isPlaced={!props.entry.missingClassNames.has(className)}
          />
        )}
      </For>
    </ul>
  </Show>
);
