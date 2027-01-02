import { type Element as SolidElement, For } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import outlineStyles from '../outlined-text/outlined-text.module.css';
import styles from './match-frame.module.css';
import { TEAMS } from '@volt/world';

interface MatchFrameProps {
  readonly title: string;
  readonly titleTeam: number | undefined;
  readonly teamScores?: readonly number[];
  readonly listTeam: (team: number) => SolidElement;
  readonly children: SolidElement;
}

export const MatchFrame = (props: MatchFrameProps) => {
  loadPanelArt('snowstorm-scenery');
  return (
    <>
      <div class={styles['scenery']} />
      <div class={styles['shade']}>
        <section class={styles['frame']} aria-label={props.title}>
          <div class={styles['top']}>
            <For each={TEAMS}>
              {(team) => (
                <span class={[styles['teamScore'], outlineStyles['outlined']]} data-team={team}>
                  {props.teamScores?.[team - 1]}
                </span>
              )}
            </For>
            <span class={styles['logo']} />
          </div>
          <h2 class={[styles['title'], outlineStyles['outlined']]} data-team={props.titleTeam}>
            {props.title}
          </h2>
          <For each={TEAMS}>
            {(team) => (
              <div class={styles['team']} data-team={team}>
                {props.listTeam(team)}
              </div>
            )}
          </For>
          {props.children}
        </section>
      </div>
    </>
  );
};
