import { Loading, Show } from 'solid-js';
import type { ChestPageProps } from './chest-page-props.ts';
import { StoredCredits } from './stored-credits.tsx';
import { StoredFurniture } from './stored-furniture.tsx';

export const ChestContents = (props: ChestPageProps) => (
  <Loading>
    <Show
      when={props.chest.kind === 'furniture' && props.chest}
      keyed
      fallback={
        <Show when={props.chest.kind === 'credits' && props.chest}>
          {(chest) => (
            <StoredCredits
              controls={props.controls}
              furnitureId={chest().furnitureId}
              credits={chest().credits}
              canWithdraw={props.rights.canWithdraw}
              onWithdraw={(credits) =>
                props.controls.wiredChests.commands.withdrawCredits(chest().furnitureId, credits)
              }
            />
          )}
        </Show>
      }
    >
      {(chest) => (
        <StoredFurniture
          stored={chest.stored}
          building={props.controls.building}
          canWithdraw={props.rights.canWithdraw}
          onWithdraw={(type, amount) =>
            props.controls.wiredChests.commands.withdrawFurniture(chest.furnitureId, type, amount)
          }
        />
      )}
    </Show>
  </Loading>
);
