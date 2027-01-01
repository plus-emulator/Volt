import { createSignal, onSettled } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { readPlainText } from '../read-plain-text.ts';
import { RANKING_CHOICES, type RankingChoice } from './ranking-choices.ts';
import { RankingHeading } from './ranking-heading.tsx';
import { RankingPage } from './ranking-page.tsx';
import styles from './ranking-section.module.css';
import type { SectionProps } from './section-props.ts';
import { SectionWindow } from './section-window.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';

type RankingPart = 'explanation' | 'option' | 'title';

const RANKING_RULES: WindowRules = { size: [412, 650], place: 'center', margins: [56, 18, 17] };

export const RankingSection = (props: SectionProps) => {
  const { commands, progress } = props.controls;
  const text = useWindowTexts();
  const [choice, setChoice] = createSignal(RANKING_CHOICES[0]);
  const ranking = followSource(progress, ({ badgeRanking }) => badgeRanking);
  const shown = () => {
    const listed = ranking();
    return listed?.scope === choice().value ? listed : undefined;
  };
  const describe = (part: RankingPart, chosen: RankingChoice): string =>
    text(chosen[part], { rarity: chosen.rarity ? text(chosen.rarity) : '' });
  const show = (chosen: RankingChoice, wantedPage: number): void => {
    setChoice(chosen);
    commands.requestBadgeRanking(chosen.value, wantedPage);
  };
  onSettled(() => commands.requestBadgeRanking(RANKING_CHOICES[0].value, 0));
  return (
    <SectionWindow
      title={describe('title', choice())}
      frame={choice().frame}
      rules={RANKING_RULES}
      onClose={props.onClose}
    >
      <div class={styles['ranking']}>
        <RankingHeading
          title={describe('title', choice())}
          options={RANKING_CHOICES.map((listed) => ({ value: listed.value, title: describe('option', listed) }))}
          value={choice().value}
          onChange={(value) => show(RANKING_CHOICES.find((listed) => listed.value === value) ?? RANKING_CHOICES[0], 0)}
        />
        <div class={styles['info']}>
          <span class={styles['emblem']} data-choice={choice().value}>
            <ArtIcon name={choice().emblem} title="" />
          </span>
          <p class={styles['explanation']}>{readPlainText(describe('explanation', choice()))}</p>
        </div>
        <RankingPage
          ranking={shown()}
          emblem={choice().rowEmblem}
          onPage={(wanted) => show(choice(), wanted)}
          onOpenProfile={props.onOpenProfile}
        />
      </div>
    </SectionWindow>
  );
};
