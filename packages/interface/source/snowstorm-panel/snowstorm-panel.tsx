import { createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { LessonPage } from './lesson-page.tsx';
import { LobbyPage } from './lobby-page.tsx';
import { MatchRankingWindow } from './match-ranking-window.tsx';
import styles from './snowstorm-panel.module.css';
import { type SnowstormPageName, StartPage } from './start-page.tsx';

interface SnowstormPanelProps {
  readonly controls: Pick<
    HotelControls,
    'catalogue' | 'groups' | 'links' | 'locateImage' | 'player' | 'profile' | 'purse' | 'snowstorm'
  >;
  readonly onClose: () => void;
}

const SNOWSTORM_RULES: WindowRules = { size: [413, 530], place: 'center', margins: [36, 3, 3] };

export const SnowstormPanel = (props: SnowstormPanelProps) => {
  const { commands, snowstorm } = props.controls.snowstorm;
  const readText = useWindowTexts();
  loadPanelArt('snowstorm');
  const [pageName, setPageName] = createSignal<SnowstormPageName>('start');
  const [lessonNumber, setLessonNumber] = createSignal(0);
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
                <LessonPage lessonNumber={lessonNumber()} onTurn={setLessonNumber} onReturn={showStart} />
              </Show>
            }
          >
            {(opened) => <LobbyPage lobby={opened()} controls={props.controls.snowstorm} />}
          </Show>
        </div>
      </Panel>
      <Show when={isRankingOpen()}>
        <MatchRankingWindow controls={props.controls} onClose={() => setIsRankingOpen(false)} />
      </Show>
    </>
  );
};
