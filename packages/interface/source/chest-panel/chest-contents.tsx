import { Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { ChestLock } from './chest-lock.tsx';
import type { ChestPageProps } from './chest-page-props.ts';
import styles from './chest-panel.module.css';
import { StoredCredits } from './stored-credits.tsx';
import { StoredFurniture } from './stored-furniture.tsx';

export const ChestContents = (props: ChestPageProps) => (
  <div class={styles['page']}>
    <Show when={props.settings.description}>{(description) => <p class={styles['text']}>{description()}</p>}</Show>
    <Show when={props.chest.kind === 'credits' && props.chest}>
      {(chest) => (
        <StoredCredits
          credits={chest().credits}
          canWithdraw={props.rights.canWithdraw}
          onWithdraw={(credits) => props.controls.commands.withdrawCredits(chest().furnitureId, credits)}
        />
      )}
    </Show>
    <Show when={props.chest.kind === 'furniture' && props.chest} keyed>
      {(chest) => (
        <StoredFurniture
          stored={chest.stored}
          loadDescriber={props.controls.building.loadDescriber}
          canWithdraw={props.rights.canWithdraw}
          onWithdraw={(type, amount) => props.controls.commands.withdrawFurniture(chest.furnitureId, type, amount)}
        />
      )}
    </Show>
    <p class={styles['text']}>
      {props.settings.amount.toLocaleString()} of {props.settings.capacity.toLocaleString()} stored
    </p>
    <ButtonRow>
      <Show when={props.rights.canDeposit}>
        <PushButton isMainAction onPress={() => props.controls.commands.startDeposit(props.chest.furnitureId)}>
          {props.rights.canWithdraw ? 'Put in' : 'Donate'}
        </PushButton>
      </Show>
      <Show when={props.rights.canWithdraw && props.settings.amount > 0}>
        <ConfirmedButton
          title="Take everything"
          question="Take everything?"
          consequence={
            props.chest.kind === 'credits'
              ? 'All the credits go to your purse.'
              : 'All the furniture goes to your inventory.'
          }
          onConfirm={() => props.controls.commands.empty(props.chest.furnitureId)}
        />
      </Show>
    </ButtonRow>
    <Show when={props.settings.isWired}>
      <ChestLock {...props} />
    </Show>
  </div>
);
