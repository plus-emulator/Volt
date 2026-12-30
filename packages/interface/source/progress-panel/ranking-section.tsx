import type { RankingScope } from '@volt/world';
import { createSignal, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { SelectField } from '../select-field/select-field.tsx';
import { readPlainText } from '../read-plain-text.ts';
import { RankingPage } from './ranking-page.tsx';
import styles from './ranking-section.module.css';
import type { SectionProps } from './section-props.ts';
import { SectionWindow } from './section-window.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';

type RarityScope = 'uncommon' | 'rare' | 'epic' | 'mythical' | 'legendary' | 'unique';

interface RankingChoice {
  readonly value: RankingScope;
  readonly emblem: string;
  readonly option: WindowTextKey;
  readonly explanation: WindowTextKey;
  readonly title: WindowTextKey;
  readonly rarity?: WindowTextKey;
}

const chooseRarity = (value: RarityScope, emblem: string): RankingChoice => ({
  value,
  emblem,
  option: 'badge_leaderboard.option.rarity',
  explanation: `badge_leaderboard.info.rarity.${value}`,
  title: 'badge_leaderboard.title.rarity',
  rarity: `badge.rarity.${value}`,
});

const CHOICES: readonly [RankingChoice, ...RankingChoice[]] = [
  {
    value: 'allBadges',
    emblem: 'ranking',
    option: 'badge_leaderboard.option.total_badges',
    explanation: 'badge_leaderboard.info.total_badges',
    title: 'badge_leaderboard.title.total_badges',
  },
  {
    value: 'achievementScore',
    emblem: 'ranking-achievement-extended',
    option: 'badge_leaderboard.option.achievement_level',
    explanation: 'badge_leaderboard.info.achievement_level',
    title: 'badge_leaderboard.title.achievement_level',
  },
  chooseRarity('uncommon', 'ranking_uncommon-extended'),
  chooseRarity('rare', 'ranking_rare-extended'),
  chooseRarity('epic', 'ranking_very_rare-extended'),
  chooseRarity('mythical', 'ranking_mythical-extended'),
  chooseRarity('legendary', 'ranking_legendary-extended'),
  chooseRarity('unique', 'ranking_unique-extended'),
];

type RankingPart = 'explanation' | 'option' | 'title';

const RANKING_RULES: WindowRules = { size: [412, 650], place: ['center', 20] };

export const RankingSection = (props: SectionProps) => {
  const { commands, progress } = props.controls;
  const text = useWindowTexts();
  const [choice, setChoice] = createSignal(CHOICES[0]);
  const [page, setPage] = createSignal(0);
  const ranking = followSource(progress, ({ badgeRanking }) => badgeRanking);
  const shown = () => {
    const listed = ranking();
    return listed?.scope === choice().value && listed.page === page() ? listed : undefined;
  };
  const describe = (part: RankingPart, chosen: RankingChoice): string =>
    text(chosen[part], { rarity: chosen.rarity ? text(chosen.rarity) : '' });
  const show = (chosen: RankingChoice, wantedPage: number): void => {
    setChoice(chosen);
    setPage(wantedPage);
    commands.requestBadgeRanking(chosen.value, wantedPage);
  };
  onSettled(() => commands.requestBadgeRanking(CHOICES[0].value, 0));
  return (
    <SectionWindow title={describe('title', choice())} rules={RANKING_RULES} onClose={props.onClose}>
      <div class={styles['ranking']}>
        <SelectField
          title="Ranking"
          isTitleHidden
          options={CHOICES.map((listed) => ({ value: listed.value, title: describe('option', listed) }))}
          value={choice().value}
          onChange={(value) => show(CHOICES.find((listed) => listed.value === value) ?? CHOICES[0], 0)}
        />
        <div class={styles['info']}>
          <span class={styles['emblem']}>
            <ArtIcon name={choice().emblem} title="" />
          </span>
          <p class={styles['explanation']}>{readPlainText(describe('explanation', choice()))}</p>
        </div>
        <Show when={shown()} fallback={<p class={styles['list']}>Loading the ranking…</p>}>
          {(listed) => (
            <RankingPage
              ranking={listed()}
              onPage={(wanted) => show(choice(), wanted)}
              onOpenProfile={props.onOpenProfile}
            />
          )}
        </Show>
      </div>
    </SectionWindow>
  );
};
