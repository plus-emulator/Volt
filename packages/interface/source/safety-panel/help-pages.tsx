import type { Player } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { LargeButton } from '../large-button/large-button.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { BlockedPlayers } from './blocked-players.tsx';
import { OwnReport } from './own-report.tsx';
import { PastChat } from './past-chat.tsx';
import styles from './safety-panel.module.css';
import type { SafetyTab } from './safety-tab.ts';

interface HelpPagesProps {
  readonly controls: SafetyControls;
  readonly player: Player;
  readonly chosen: SafetyTab;
  readonly onChoose: (tab: SafetyTab | undefined) => void;
}

const listTabs = (readText: TextReader): readonly SelectOption<SafetyTab>[] => [
  { value: 'chat', title: readText('tooltip.chathistory') },
  { value: 'report', title: readText('report.status.title') },
  { value: 'blocked', title: 'Blocked players' },
];

export const HelpPages = (props: HelpPagesProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['safety']}>
      <TabBar tabs={listTabs(readText)} chosen={props.chosen} onChoose={props.onChoose} />
      <div class={styles['page']}>
        <Switch>
          <Match when={props.chosen === 'chat'}>
            <PastChat controls={props.controls} player={props.player} />
          </Match>
          <Match when={props.chosen === 'report'}>
            <OwnReport controls={props.controls} />
          </Match>
          <Match when={props.chosen === 'blocked'}>
            <BlockedPlayers controls={props.controls} />
          </Match>
        </Switch>
      </div>
      <div class={styles['back']}>
        <LargeButton color="gray" onPress={() => props.onChoose(undefined)}>
          {readText('generic.back')}
        </LargeButton>
      </div>
    </div>
  );
};
