import { createSignal, onSettled } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { readPlainText } from '../read-plain-text.ts';
import { BADGE_RANKING_CHOICES, type BadgeRankingChoice } from './badge-ranking-choices.ts';
import { BadgeRankingHeading } from './badge-ranking-heading.tsx';
import { BadgeRankingPage } from './badge-ranking-page.tsx';
import styles from './badge-ranking-panel.module.css';
import type { ProgressPanelProps } from '../progress-window/progress-panel-props.ts';
import { ProgressWindow } from '../progress-window/progress-window.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';

type BadgeRankingPart = 'explanation' | 'option' | 'title';

const BADGE_RANKING_RULES: WindowRules = { size: [412, 650], place: 'center', margins: [56, 18, 17] };

export const BadgeRankingPanel = (props: ProgressPanelProps) => {
  const { commands, progress } = props.controls.progress;
  const text = useWindowTexts();
  const [choice, setChoice] = createSignal(BADGE_RANKING_CHOICES[0]);
  const ranking = followSource(progress, ({ badgeRanking }) => badgeRanking);
  const shown = () => {
    const listed = ranking();
    return listed?.scope === choice().value ? listed : undefined;
  };
  const describe = (part: BadgeRankingPart, chosen: BadgeRankingChoice): string =>
    text(chosen[part], { rarity: chosen.rarity ? text(chosen.rarity) : '' });
  const show = (chosen: BadgeRankingChoice, wantedPage: number): void => {
    setChoice(chosen);
    commands.requestBadgeRanking(chosen.value, wantedPage);
  };
  onSettled(() => commands.requestBadgeRanking(BADGE_RANKING_CHOICES[0].value, 0));
  return (
    <ProgressWindow
      title={describe('title', choice())}
      frame={choice().frame}
      rules={BADGE_RANKING_RULES}
      onClose={props.onClose}
    >
      <div class={styles['ranking']}>
        <BadgeRankingHeading
          title={describe('title', choice())}
          options={BADGE_RANKING_CHOICES.map((listed) => ({ value: listed.value, title: describe('option', listed) }))}
          value={choice().value}
          onChange={(value) =>
            show(BADGE_RANKING_CHOICES.find((listed) => listed.value === value) ?? BADGE_RANKING_CHOICES[0], 0)
          }
        />
        <div class={styles['info']}>
          <span class={styles['emblem']} data-choice={choice().value}>
            <ArtIcon name={choice().emblem} title="" />
          </span>
          <p class={styles['explanation']}>{readPlainText(describe('explanation', choice()))}</p>
        </div>
        <BadgeRankingPage
          ranking={shown()}
          emblem={choice().rowEmblem}
          onPage={(wanted) => show(choice(), wanted)}
          onOpenProfile={props.controls.profile.commands.open}
        />
      </div>
    </ProgressWindow>
  );
};
