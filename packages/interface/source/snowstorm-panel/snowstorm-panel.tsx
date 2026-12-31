import { createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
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
const MATCH_RANKING_RULES: WindowRules = { size: [437, 511], place: 'center', margins: [36, 3, 3] };

const MatchRankingWindow = (props: SnowstormPanelProps) => {
  const readText = useWindowTexts();
  return (
    <Panel title={readText('snowwar.leaderboards.link')} rules={MATCH_RANKING_RULES} onClose={props.onClose}>
      <div class={styles['ranking']}>
        <MatchRankingPage controls={props.controls} />
      </div>
    </Panel>
  );
};

export const SnowstormPanel = (props: SnowstormPanelProps) => {
  const { commands, snowstorm } = props.controls;
  const readText = useWindowTexts();
  loadPanelArt('snowstorm');
  const [pageName, setPageName] = createSignal<SnowstormPageName>('start');
  const [isRankingOpen, setIsRankingOpen] = createSignal(false);
  const lobby = followSource(snowstorm, (source) => source.lobby);
  const showStart = (): void => {
    setPageName('start');
  };
  const openPage = (name: SnowstormPageName): void => {
    if (name === 'ranking') setIsRankingOpen(true);
    else setPageName(name);
  };
  const close = (): void => {
    if (lobby()) commands.leave();
    props.onClose();
  };
  onSettled(() => commands.request());
  return (
    <>
      <Panel title={readText('games.main.title')} rules={SNOWSTORM_RULES} onClose={close}>
        <div class={styles['snowstorm']}>
          <Show
            when={lobby()}
            fallback={
              <Show
                when={pageName() === 'lessons'}
                fallback={<StartPage controls={props.controls} onOpenPage={openPage} />}
              >
                <LessonPage onReturn={showStart} />
              </Show>
            }
          >
            {(opened) => <LobbyPage lobby={opened()} controls={props.controls} />}
          </Show>
        </div>
      </Panel>
      <Show when={isRankingOpen()}>
        <MatchRankingWindow controls={props.controls} onClose={() => setIsRankingOpen(false)} />
      </Show>
    </>
  );
};
