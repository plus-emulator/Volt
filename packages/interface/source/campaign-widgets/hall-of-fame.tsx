import type { HallOfFamePlayer } from '@volt/world';
import { createSignal, For, onSettled, Show, untrack } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { CampaignWidgetProps } from './campaign-widget-props.ts';
import { HallOfFameEntry } from './hall-of-fame-entry.tsx';
import styles from './hall-of-fame.module.css';

interface HallOfFameProps extends CampaignWidgetProps {
  readonly goalCode: string;
  readonly competitionCode: string | undefined;
}

const PLACE_COUNT = 10;

export const HallOfFame = (props: HallOfFameProps) => {
  loadPanelArt('campaign-widgets');
  const { campaigns, commands } = props.controls.campaigns;
  const players = followSource(campaigns, ({ hallOfFame }): readonly HallOfFamePlayer[] =>
    hallOfFame?.goalCode === props.goalCode ? hallOfFame.players.slice(0, PLACE_COUNT) : [],
  );
  const [pointedId, setPointedId] = createSignal<number>();
  const shownId = (): number | undefined => pointedId() ?? players()[0]?.accountId;
  onSettled(() => commands.requestHallOfFame(untrack(() => props.goalCode)));
  return (
    <Show when={players().length > 0}>
      <ol class={styles['hall']}>
        <For each={players()} keyed={({ accountId }) => accountId}>
          {(player, index) => (
            <HallOfFameEntry
              {...props}
              player={player()}
              place={index()}
              isShown={player().accountId === shownId()}
              onPoint={setPointedId}
            />
          )}
        </For>
      </ol>
    </Show>
  );
};
