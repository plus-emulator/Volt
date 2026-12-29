import type { PluginApi } from '@volt/plugin-api';
import { createMemo, Loading, Match, Show, Switch } from 'solid-js';
import { BehaviourSection } from '../behaviour-section/behaviour-section.tsx';
import { ConnectionSection } from '../connection-section/connection-section.tsx';
import { RewardSection } from '../reward-section/reward-section.tsx';
import type { SetupForm } from '../setup-form.ts';

export type SetupTab = 'connection' | 'behaviour' | 'rewards';

interface SetupSectionsProps {
  readonly tab: SetupTab;
  readonly form: SetupForm;
  readonly hotel: PluginApi;
}

export const SetupSections = (props: SetupSectionsProps) => {
  const describe = createMemo(() => props.hotel.loadRewardDescriber());
  return (
    <Show when={props.form.saved()}>
      {(saved) => (
        <Show when={props.form.draft()}>
          {(draft) => (
            <Loading>
              <Switch>
                <Match when={props.tab === 'connection'}>
                  <ConnectionSection saved={saved()} draft={draft()} form={props.form} hotel={props.hotel} />
                </Match>
                <Match when={props.tab === 'behaviour'}>
                  <BehaviourSection draft={draft()} form={props.form} hotel={props.hotel} />
                </Match>
                <Match when={props.tab === 'rewards'}>
                  <RewardSection {...props} rewards={draft().rewards} isBonus={false} describe={describe()} />
                  <RewardSection {...props} rewards={draft().rewards} isBonus describe={describe()} />
                </Match>
              </Switch>
            </Loading>
          )}
        </Show>
      )}
    </Show>
  );
};
