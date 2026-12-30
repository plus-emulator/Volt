import { createSignal, Match, onSettled, Show, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { LessonPage } from './lesson-page.tsx';
import { LobbyPage } from './lobby-page.tsx';
import { MatchRankingPage } from './match-ranking-page.tsx';
import styles from './snowstorm-panel.module.css';
import { type SnowstormPageName, StartPage } from './start-page.tsx';

interface SnowstormPanelProps {
  readonly controls: SnowstormControls;
  readonly onClose: () => void;
}

const SNOWSTORM_RULES: WindowRules = { size: [413, 530], place: 'center', margins: [36, 3, 3] };

export const SnowstormPanel = (props: SnowstormPanelProps) => {
  const { commands, snowstorm } = props.controls;
  loadPanelArt('snowstorm');
  const [pageName, setPageName] = createSignal<SnowstormPageName>('start');
  const lobby = followSource(snowstorm, (source) => source.lobby);
  const showStart = (): void => {
    setPageName('start');
  };
  const close = (): void => {
    if (lobby()) commands.leave();
    props.onClose();
  };
  onSettled(() => commands.request());
  return (
    <Panel title="SnowStorm" rules={SNOWSTORM_RULES} onClose={close}>
      <div class={styles['snowstorm']}>
        <Show
          when={lobby()}
          fallback={
            <Switch fallback={<StartPage controls={props.controls} onOpenPage={setPageName} />}>
              <Match when={pageName() === 'lessons'}>
                <LessonPage onReturn={showStart} />
              </Match>
              <Match when={pageName() === 'ranking'}>
                <MatchRankingPage controls={props.controls} onReturn={showStart} />
              </Match>
            </Switch>
          }
        >
          {(opened) => <LobbyPage lobby={opened()} controls={props.controls} />}
        </Show>
      </div>
    </Panel>
  );
};
